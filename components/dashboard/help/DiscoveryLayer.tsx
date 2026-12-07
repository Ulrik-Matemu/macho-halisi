"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { DISCOVERY_ITEMS } from "@/lib/dashboard/help/discovery";
import { discoveryTourId } from "@/lib/dashboard/help/tours";
import { findVisibleTarget } from "@/lib/dashboard/help/targets";
import { roleAllowed, type DiscoveryItem } from "@/lib/dashboard/help/types";
import { useHelp } from "./help-context";
import RichText from "./RichText";

const MAX_BEACONS = 2;
const POP_W = 300;

interface Placed {
  item: DiscoveryItem;
  x: number;
  y: number;
}

/** The element is on screen and not covered (e.g. scrolled under the sticky top bar or behind a dialog). */
function uncoveredRect(el: HTMLElement): DOMRect | null {
  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return null;
  const x = Math.min(Math.max(r.left + Math.min(r.width / 2, 24), 1), vw - 1);
  const y = Math.min(Math.max(r.top + Math.min(r.height / 2, 16), 1), vh - 1);
  const hit = document.elementFromPoint(x, y);
  if (!hit || !(el === hit || el.contains(hit) || hit.contains(el))) return null;
  return r;
}

/**
 * Pulsing dots on features the user hasn't discovered yet (see
 * lib/dashboard/help/discovery.ts). Hidden until the welcome tour has been
 * dealt with, during tours and while the Help Center or a dialog is open,
 * and at most two at a time so pages never look noisy.
 */
export default function DiscoveryLayer() {
  const { role, progress, activeTour, helpOpen, startTour, markDiscoverySeen } = useHelp();
  const pathname = usePathname() || "";
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const candidates = useMemo(
    () => DISCOVERY_ITEMS.filter((d) => roleAllowed(d.roles, role) && !progress.discoverySeen.includes(d.id) && d.page.match.test(pathname)),
    [role, progress.discoverySeen, pathname]
  );

  const enabled = progress.welcome === "done" && !activeTour && !helpOpen && candidates.length > 0;

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let lastSig = "";
    const tick = () => {
      // Positions follow scrolling every frame; a dialog check is cheap enough to do alongside.
      const blocked = Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
      const next: Placed[] = [];
      if (!blocked) {
        for (const item of candidates) {
          if (next.length >= MAX_BEACONS) break;
          const el = findVisibleTarget(item.target);
          const r = el && uncoveredRect(el);
          if (!r) continue;
          next.push({ item, x: Math.round(Math.min(r.right - 3, window.innerWidth - 10)), y: Math.round(Math.max(r.top + 3, 6)) });
        }
      }
      const sig = next.map((p) => `${p.item.id}@${p.x},${p.y}`).join("|");
      if (sig !== lastSig) {
        lastSig = sig;
        setPlaced(next);
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [enabled, candidates]);

  // Close the popover on outside click / Esc.
  useEffect(() => {
    if (!openId) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (popRef.current?.contains(t) || t.closest("[data-discovery-beacon]")) return;
      setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpenId(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [openId]);

  useEffect(() => {
    if (openId) popRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [openId]);

  if (!enabled || placed.length === 0) return null;
  const open = placed.find((p) => p.item.id === openId);

  return (
    <>
      {placed.map(({ item, x, y }) => (
        <button
          key={item.id}
          type="button"
          data-discovery-beacon
          aria-label={`New: ${item.title}`}
          aria-expanded={openId === item.id}
          onClick={() => setOpenId((v) => (v === item.id ? null : item.id))}
          className="dash-focusable fixed z-[45] w-5 h-5 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full cursor-pointer"
          style={{ top: y, left: x }}
        >
          <span className="dash-beacon-ring absolute inset-0 rounded-full" aria-hidden="true" />
          <span className="relative w-2.5 h-2.5 rounded-full" style={{ background: "var(--dash-accent)", boxShadow: "0 0 0 2px var(--dash-bg)" }} aria-hidden="true" />
        </button>
      ))}

      {open && (
        <div
          ref={popRef}
          role="dialog"
          aria-label={`New feature: ${open.item.title}`}
          className="fixed z-[46] rounded-lg shadow-2xl p-4 space-y-2.5 animate-in fade-in"
          style={{
            width: Math.min(POP_W, window.innerWidth - 16),
            top: Math.min(open.y + 16, window.innerHeight - 220),
            left: Math.min(Math.max(8, open.x - POP_W + 24), window.innerWidth - Math.min(POP_W, window.innerWidth - 16) - 8),
            background: "var(--dash-surface-2)",
            border: "1px solid var(--dash-accent-soft-border)",
          }}
        >
          <p className="dash-label flex items-center gap-1.5" style={{ color: "var(--dash-accent)" }}>
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> New for you
          </p>
          <p className="text-sm font-semibold" style={{ color: "var(--dash-text)" }}>
            {open.item.title}
          </p>
          <div className="space-y-2">
            <RichText text={open.item.body} className="text-[13px] leading-relaxed" style={{ color: "var(--dash-text-muted)" }} />
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                markDiscoverySeen(open.item.id);
                setOpenId(null);
              }}
              className="dash-focusable px-3 py-1.5 rounded-md text-[13px] cursor-pointer"
              style={{ color: "var(--dash-text-muted)" }}
            >
              Got it
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenId(null);
                startTour(discoveryTourId(open.item.id));
              }}
              className="dash-focusable px-3 py-1.5 rounded-md text-[13px] font-medium cursor-pointer"
              style={{ background: "var(--dash-accent-fill)", color: "var(--dash-accent-on-fill)" }}
            >
              Show me
            </button>
          </div>
        </div>
      )}
    </>
  );
}
