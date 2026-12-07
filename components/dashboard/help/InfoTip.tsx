"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Info, ArrowRight } from "lucide-react";
import { TIPS, type TipId } from "@/lib/dashboard/help/tips";
import { useHelpOptional } from "./help-context";

const WIDTH = 288;
const GAP = 8;
const OPEN_DELAY = 120;
const CLOSE_DELAY = 180;

/**
 * ⓘ button that explains the field or figure next to it.
 *
 * - Opens on hover, keyboard focus, or tap/click (click "pins" it open).
 * - The text is also wired to the button via aria-describedby, so screen
 *   readers announce it without opening anything.
 * - Esc or clicking elsewhere closes it; "Learn more" opens the Help Center.
 * - The popover is portalled to the dashboard root (like ui/Menu) because
 *   the editor bars use backdrop-filter, which would trap a fixed child.
 */
export default function InfoTip({ id, size = 14 }: { id: TipId; size?: number }) {
  const tip = TIPS[id];
  const help = useHelpOptional();
  const descId = useId();
  const popId = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const show = useCallback((delay = 0) => {
    clearTimer();
    const go = () => {
      setRoot(btnRef.current?.closest<HTMLElement>('[data-app="dashboard"]') ?? document.body);
      setOpen(true);
    };
    if (delay) timer.current = setTimeout(go, delay);
    else go();
  }, []);

  const hide = useCallback((delay = 0) => {
    clearTimer();
    const go = () => {
      setOpen(false);
      setPinned(false);
      setPos(null);
    };
    if (delay) timer.current = setTimeout(go, delay);
    else go();
  }, []);

  useEffect(() => clearTimer, []);

  const place = useCallback(() => {
    const btn = btnRef.current;
    const pop = popRef.current;
    if (!btn || !pop) return;
    const r = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(WIDTH, vw - 16);
    const h = pop.offsetHeight;
    const below = r.bottom + GAP + h <= vh - 8 || r.top - GAP - h < 8;
    const top = below ? r.bottom + GAP : r.top - GAP - h;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8);
    setPos({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  // Esc closes; a click outside closes a pinned tip.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        hide();
        btnRef.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || popRef.current?.contains(t)) return;
      hide();
    };
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, hide]);

  if (!tip) return null;
  const canLearnMore = Boolean(tip.topicId && help);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={`About: ${tip.title}`}
        aria-describedby={descId}
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        data-help-tip={id}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (open && pinned) hide();
          else {
            setPinned(true);
            show();
          }
        }}
        onMouseEnter={() => !pinned && show(OPEN_DELAY)}
        onMouseLeave={() => !pinned && hide(CLOSE_DELAY)}
        onFocus={() => show()}
        onBlur={(e) => {
          if (popRef.current?.contains(e.relatedTarget as Node)) return;
          if (!pinned) hide(CLOSE_DELAY);
        }}
        className="dash-focusable inline-flex items-center justify-center rounded-full shrink-0 align-middle cursor-help transition-colors"
        style={{ width: size + 8, height: size + 8, color: open ? "var(--dash-accent)" : "var(--dash-text-subtle)" }}
      >
        <Info style={{ width: size, height: size }} aria-hidden="true" />
      </button>
      <span id={descId} className="sr-only">
        {tip.text}
      </span>
      {open &&
        root &&
        createPortal(
          <div
            ref={popRef}
            id={popId}
            role={canLearnMore ? "dialog" : "tooltip"}
            aria-label={canLearnMore ? tip.title : undefined}
            onMouseEnter={clearTimer}
            onMouseLeave={() => !pinned && hide(CLOSE_DELAY)}
            onBlur={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node) || e.relatedTarget === btnRef.current) return;
              if (!pinned) hide(CLOSE_DELAY);
            }}
            className="fixed z-[70] rounded-lg shadow-2xl p-3.5 space-y-1.5 text-left animate-in fade-in"
            style={{
              width: Math.min(WIDTH, typeof window !== "undefined" ? window.innerWidth - 16 : WIDTH),
              top: pos?.top ?? -9999,
              left: pos?.left ?? -9999,
              background: "var(--dash-surface-2)",
              border: "1px solid var(--dash-border-strong)",
            }}
          >
            <p className="text-[13px] font-semibold normal-case tracking-normal" style={{ color: "var(--dash-text)" }}>
              {tip.title}
            </p>
            <p className="text-[13px] leading-relaxed normal-case tracking-normal font-normal" style={{ color: "var(--dash-text-muted)" }}>
              {tip.text}
            </p>
            {canLearnMore && (
              <button
                type="button"
                onClick={() => {
                  hide();
                  help?.openHelp(tip.topicId);
                }}
                className="dash-focusable inline-flex items-center gap-1 text-xs font-medium rounded pt-1 cursor-pointer normal-case tracking-normal"
                style={{ color: "var(--dash-accent)" }}
              >
                Learn more <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
          </div>,
          root
        )}
    </>
  );
}
