"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Compass, X } from "lucide-react";
import { getTour } from "@/lib/dashboard/help/tours";
import { findVisibleTarget, type TourTarget } from "@/lib/dashboard/help/targets";
import { roleAllowed, type Placement, type TourStep } from "@/lib/dashboard/help/types";
import { useHelp } from "./help-context";
import RichText from "./RichText";
import { isTypingTarget, useFocusTrap } from "./useFocusTrap";

const PAD = 6; // spotlight padding around the target
const GAP = 14; // distance between spotlight and card
const EDGE = 12; // minimum distance from the viewport edge
const CARD_W = 360;
const NAV_TIMEOUT_MS = 8000;

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Resolved {
  key: string;
  /** Index of this step in the role-filtered list (for "3 / 9"). */
  index: number;
  /** Page it was resolved on; the card hides as soon as the user leaves it. */
  path: string;
  step: TourStep;
  /** The key actually found (the step's target or its mobile fallback). */
  found: TourTarget | null;
  /** A required target was missing: show fallback copy in a centred card. */
  missing: boolean;
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Polls (every 100 ms) until a target is visible. If only the mobile
 * fallback is visible, it's accepted after a short grace period so phones
 * don't wait out the whole timeout for a sidebar that will never appear.
 */
function waitForTarget(target: TourTarget, mobile: TourTarget | undefined, timeoutMs: number, cancelled: () => boolean): Promise<{ el: HTMLElement; key: TourTarget } | null> {
  const started = Date.now();
  return new Promise((resolve) => {
    const check = () => {
      if (cancelled()) return resolve(null);
      const el = findVisibleTarget(target);
      if (el) return resolve({ el, key: target });
      const elapsed = Date.now() - started;
      if (mobile && elapsed >= 300) {
        const m = findVisibleTarget(mobile);
        if (m) return resolve({ el: m, key: mobile });
      }
      if (elapsed >= timeoutMs) return resolve(null);
      setTimeout(check, 100);
    };
    check();
  });
}

function sameRect(a: Rect | null, b: Rect | null) {
  return !!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;
}

function computeCardPosition(target: Rect | null, card: { w: number; h: number }, vw: number, vh: number, placement: Placement = "auto"): { top: number; left: number; width: number } {
  const width = Math.min(CARD_W, vw - EDGE * 2);

  // No target: centred.
  if (!target) return { top: Math.max(EDGE, (vh - card.h) / 2), left: (vw - width) / 2, width };

  // Phones: dock to the bottom (or top if the target is in the lower half).
  if (vw < 640) {
    const targetMid = target.top + target.height / 2;
    return { top: targetMid > vh / 2 ? EDGE : vh - card.h - EDGE, left: EDGE, width };
  }

  const fits: Record<Exclude<Placement, "auto">, boolean> = {
    bottom: target.top + target.height + GAP + card.h <= vh - EDGE,
    top: target.top - GAP - card.h >= EDGE,
    right: target.left + target.width + GAP + width <= vw - EDGE,
    left: target.left - GAP - width >= EDGE,
  };
  const order: Exclude<Placement, "auto">[] =
    placement === "auto" ? ["bottom", "top", "right", "left"] : [placement, ...(["bottom", "top", "right", "left"] as const).filter((p) => p !== placement)];
  const side = order.find((p) => fits[p]);

  const clampX = (x: number) => Math.min(Math.max(EDGE, x), vw - width - EDGE);
  const clampY = (y: number) => Math.min(Math.max(EDGE, y), vh - card.h - EDGE);
  const centreX = target.left + target.width / 2 - width / 2;
  const centreY = target.top + target.height / 2 - card.h / 2;

  switch (side) {
    case "bottom":
      return { top: target.top + target.height + GAP, left: clampX(centreX), width };
    case "top":
      return { top: target.top - GAP - card.h, left: clampX(centreX), width };
    case "right":
      return { top: clampY(centreY), left: target.left + target.width + GAP, width };
    case "left":
      return { top: clampY(centreY), left: target.left - GAP - width, width };
    default:
      // Target is bigger than the room around it (e.g. a whole table): float in the bottom-right corner.
      return { top: vh - card.h - EDGE, left: vw - width - EDGE * 2, width };
  }
}

/**
 * Renders the running tour: dims the page, cuts a spotlight around the
 * current step's element, and shows the step card beside it.
 *
 * Step resolution (per step): skip if `skipIfOn` matches → navigate to the
 * step's page if needed → click `clickBefore` (editor tabs) → wait for the
 * target → skip it (optional) or show fallback copy (required) if absent.
 */
export default function TourOverlay() {
  const { activeTour, role, endTour, nextStep, prevStep, skipStep } = useHelp();
  const pathname = usePathname() || "";
  const router = useRouter();
  const titleId = useId();
  const bodyId = useId();

  const tour = activeTour ? getTour(activeTour.tourId) : undefined;
  const steps = useMemo(() => (tour ? tour.steps.filter((s) => roleAllowed(s.roles, role)) : []), [tour, role]);

  const [resolved, setResolved] = useState<Resolved | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [cardSize, setCardSize] = useState({ w: CARD_W, h: 220 });

  const runRef = useRef(0);
  const pushedRef = useRef<{ key: string; at: number } | null>(null);
  const arrivedRef = useRef<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);

  const index = activeTour?.index ?? 0;
  const dir = activeTour?.dir ?? 1;
  const stepKey = tour ? `${tour.id}:${index}` : "";

  // ── Resolve the current step ──────────────────────────────────────────
  useEffect(() => {
    if (!activeTour) return;
    if (!tour || steps.length === 0) {
      endTour(false);
      return;
    }
    if (index < 0) {
      skipStep(1); // stepped back past the first showable step: resume going forward
      return;
    }
    if (index >= steps.length) {
      endTour(true); // the remaining steps were all skipped
      return;
    }

    const step = steps[index];
    const run = ++runRef.current;
    const cancelled = () => run !== runRef.current;

    // A "do it yourself" step finishes when the user lands on the expected page.
    if (step.waitFor && step.waitFor.match.test(pathname)) {
      arrivedRef.current = null;
      nextStep();
      return;
    }
    if (step.skipIfOn?.test(pathname)) {
      skipStep(dir);
      return;
    }
    if (step.page && !step.page.match.test(pathname)) {
      // We were on the right page and the user navigated away (sidebar, Back button…): stop rather than fight them.
      if (arrivedRef.current === stepKey) {
        arrivedRef.current = null;
        endTour(false);
        return;
      }
      if (step.page.href) {
        if (pushedRef.current?.key !== stepKey) {
          pushedRef.current = { key: stepKey, at: Date.now() };
          router.push(step.page.href);
        }
        const t = setTimeout(() => {
          if (!cancelled()) skipStep(dir);
        }, NAV_TIMEOUT_MS);
        return () => clearTimeout(t);
      }
      skipStep(dir); // e.g. an editor step when no itinerary is open
      return;
    }
    pushedRef.current = null;

    // Until this resolves, the previous card stays on screen with its buttons disabled (see `pending`).
    (async () => {
      if (step.clickBefore) {
        const tab = await waitForTarget(step.clickBefore, undefined, 3000, cancelled);
        if (cancelled()) return;
        tab?.el.click();
      }
      const hit = step.target ? await waitForTarget(step.target, step.targetMobile, step.optional ? 1500 : 4000, cancelled) : null;
      if (cancelled()) return;
      if (step.target && !hit && step.optional) {
        skipStep(dir);
        return;
      }
      if (hit) hit.el.scrollIntoView({ block: "center", inline: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      arrivedRef.current = stepKey;
      setResolved({ key: stepKey, index, path: pathname, step, found: hit?.key ?? null, missing: Boolean(step.target && !hit) });
    })();
    // Re-run on step change and on navigation; `activeTour` identity changes are covered by index/dir/tourId.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTour?.tourId, index, dir, pathname, steps]);

  // ── Track the target's position every frame (handles scrolling, layout shifts, re-renders) ──
  useEffect(() => {
    if (!resolved) return;
    let raf = 0;
    let el: HTMLElement | null = resolved.found ? findVisibleTarget(resolved.found) : null;
    let last: Rect | null = null;
    let lastVw = 0;
    let lastVh = 0;
    const tick = () => {
      if (resolved.found && (!el || !el.isConnected)) el = findVisibleTarget(resolved.found);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw !== lastVw || vh !== lastVh) {
        lastVw = vw;
        lastVh = vh;
        setViewport({ w: vw, h: vh });
      }
      let next: Rect | null = null;
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          next = {
            top: Math.round(Math.max(r.top - PAD, 2)),
            left: Math.round(Math.max(r.left - PAD, 2)),
            width: Math.round(Math.min(r.width + PAD * 2, vw - 4)),
            height: Math.round(Math.min(r.height + PAD * 2, vh - 4)),
          };
        }
      }
      if (!sameRect(next, last) && !(next === null && last === null)) {
        last = next;
        setRect(next);
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [resolved]);

  // Measure the card so it can be placed without overflowing.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const measure = () => setCardSize((s) => (s.w === card.offsetWidth && s.h === card.offsetHeight ? s : { w: card.offsetWidth, h: card.offsetHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(card);
    return () => ro.disconnect();
  }, [resolved?.key]);

  // Move focus to the card's main button on every new step.
  useEffect(() => {
    if (resolved) primaryRef.current?.focus({ preventScroll: true });
  }, [resolved?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const pending = Boolean(resolved && resolved.key !== stepKey);
  const waiting = Boolean(resolved?.step.waitFor && !resolved.missing);
  const isLast = index === steps.length - 1;

  const goNext = useCallback(() => {
    if (!resolved || waiting || pending) return;
    if (isLast || (resolved.missing && resolved.step.waitFor)) endTour(isLast);
    else nextStep();
  }, [resolved, waiting, pending, isLast, endTour, nextStep]);

  const canGoBack = (activeTour?.history.length ?? 0) > 0 && !pending;

  // Keyboard: Esc stops, ←/→ step (not while typing in a field).
  useEffect(() => {
    if (!activeTour) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        endTour(false);
        return;
      }
      if (isTypingTarget(e.target) || !resolved) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" && canGoBack) {
        e.preventDefault();
        prevStep();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [activeTour, resolved, goNext, canGoBack, prevStep, endTour]);

  useFocusTrap(cardRef, Boolean(resolved) && !waiting);

  if (!activeTour || !tour) return null;

  // After a navigation the old step's element is gone: show only the dimmed backdrop until the new page's step resolves.
  const shown = resolved && resolved.path === pathname ? resolved : null;
  const step = shown?.step;
  const spot = shown && !shown.missing ? rect : null;
  const vw = viewport.w || (typeof window !== "undefined" ? window.innerWidth : 1280);
  const vh = viewport.h || (typeof window !== "undefined" ? window.innerHeight : 800);
  const pos = computeCardPosition(spot, cardSize, vw, vh, step?.placement);
  const body = shown?.missing ? step?.fallbackBody ?? step?.body ?? "" : step?.body ?? "";
  const stepNumber = (resolved?.index ?? index) + 1;

  // Pointer blockers around the spotlight. On "do it yourself" steps the hole is left open so the target can be clicked.
  const blockers: React.CSSProperties[] = spot
    ? [
        { top: 0, left: 0, width: "100%", height: spot.top },
        { top: spot.top + spot.height, left: 0, width: "100%", bottom: 0 },
        { top: spot.top, left: 0, width: spot.left, height: spot.height },
        { top: spot.top, left: spot.left + spot.width, right: 0, height: spot.height },
        ...(waiting ? [] : [{ top: spot.top, left: spot.left, width: spot.width, height: spot.height }]),
      ]
    : [{ inset: 0 }];

  return (
    <div className="dash-tour" data-tour-active={tour.id}>
      {/* Dimmed backdrop with a spotlight hole */}
      <svg className="fixed inset-0 z-[60] pointer-events-none" width="100%" height="100%" aria-hidden="true">
        <defs>
          <mask id={`${titleId}-mask`}>
            <rect width="100%" height="100%" fill="white" />
            {spot && <rect x={spot.left} y={spot.top} width={spot.width} height={spot.height} rx={8} fill="black" />}
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgb(0 0 0 / 62%)" mask={`url(#${titleId}-mask)`} />
      </svg>

      {blockers.map((style, i) => (
        <div key={i} className="fixed z-[60]" style={style} onMouseDown={(e) => e.preventDefault()} aria-hidden="true" />
      ))}

      {spot && (
        <div
          className="fixed z-[61] pointer-events-none rounded-lg dash-tour-ring"
          style={{ top: spot.top, left: spot.left, width: spot.width, height: spot.height }}
          aria-hidden="true"
        />
      )}

      {shown && step && (
        <div
          ref={cardRef}
          role="dialog"
          aria-modal={!waiting}
          aria-labelledby={titleId}
          aria-describedby={bodyId}
          tabIndex={-1}
          className="fixed z-[62] rounded-xl shadow-2xl outline-none animate-in fade-in"
          style={{
            top: pos.top,
            left: pos.left,
            width: pos.width,
            maxHeight: vh - EDGE * 2,
            overflowY: "auto",
            background: "var(--dash-surface-1)",
            border: "1px solid var(--dash-accent-soft-border)",
            transition: prefersReducedMotion() ? undefined : "top 180ms ease, left 180ms ease",
          }}
        >
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="dash-label flex items-center gap-1.5 truncate" style={{ color: "var(--dash-accent)" }}>
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{tour.title}</span>
              </span>
              <button
                type="button"
                onClick={() => endTour(false)}
                aria-label="End tour"
                title="End tour (Esc)"
                className="dash-focusable p-1 -m-1 rounded-md shrink-0 cursor-pointer"
                style={{ color: "var(--dash-text-subtle)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 id={titleId} className="dash-subtitle" style={{ color: "var(--dash-text)" }}>
              {step.title}
            </h2>
            <div id={bodyId} className="space-y-2">
              <RichText text={body} className="text-sm leading-relaxed" style={{ color: "var(--dash-text-muted)" }} />
            </div>

            {waiting && (
              <p className="text-xs flex items-center gap-2" style={{ color: "var(--dash-accent)" }}>
                <span className="w-2 h-2 rounded-full dash-beacon-dot shrink-0" style={{ background: "var(--dash-accent)" }} aria-hidden="true" />
                Waiting for you to click the highlighted button…
              </p>
            )}
          </div>

          <div className="px-5 py-3.5 flex items-center justify-between gap-3" style={{ borderTop: "1px solid var(--dash-border)" }}>
            {steps.length > 1 ? (
              <div className="flex items-center gap-2 min-w-0">
                <span className="dash-code text-xs shrink-0" style={{ color: "var(--dash-text-subtle)" }}>
                  {stepNumber} / {steps.length}
                </span>
                <span className="hidden sm:block w-16 h-1 rounded-full overflow-hidden" style={{ background: "var(--dash-surface-3)" }} aria-hidden="true">
                  <span className="block h-full rounded-full" style={{ width: `${(stepNumber / steps.length) * 100}%`, background: "var(--dash-accent)" }} />
                </span>
              </div>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              {canGoBack && (
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={pending}
                  className="dash-focusable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] cursor-pointer"
                  style={{ color: "var(--dash-text-muted)" }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Back
                </button>
              )}
              {waiting ? (
                <button
                  ref={primaryRef}
                  type="button"
                  onClick={() => endTour(false)}
                  className="dash-focusable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] cursor-pointer"
                  style={{ background: "var(--dash-surface-2)", border: "1px solid var(--dash-border-strong)", color: "var(--dash-text)" }}
                >
                  End tour
                </button>
              ) : (
                <button
                  ref={primaryRef}
                  type="button"
                  onClick={goNext}
                  disabled={pending}
                  aria-busy={pending || undefined}
                  className="dash-focusable inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-[13px] font-medium cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  style={{ background: "var(--dash-accent-fill)", color: "var(--dash-accent-on-fill)" }}
                >
                  {isLast ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" /> Finish
                    </>
                  ) : shown.missing && shown.step.waitFor ? (
                    "Close tour"
                  ) : (
                    <>
                      Next <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        {shown && step ? `${tour.title}, step ${stepNumber} of ${steps.length}: ${step.title}` : ""}
      </div>
    </div>
  );
}
