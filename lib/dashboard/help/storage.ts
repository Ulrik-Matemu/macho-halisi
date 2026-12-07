"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Per-user help progress, kept in this browser only (localStorage) — same
 * approach as the chart-type preference in lib/dashboard/useChartType.ts.
 * A staff member on a new device is simply offered the welcome tour again.
 */
export interface HelpProgress {
  welcome: "pending" | "done";
  /** Tour id → version the user completed. */
  tours: Record<string, number>;
  /** Discovery item ids the user has seen ("Got it" or opened). */
  discoverySeen: string[];
}

const DEFAULT_PROGRESS: HelpProgress = { welcome: "pending", tours: {}, discoverySeen: [] };

const KEY_PREFIX = "mh-dash-help:v1:";
const CHANGE_EVENT = "mh-dash-help-change";
// Fallback when storage is unavailable (private mode), so progress still holds for this visit.
const memory = new Map<string, string>();
let cache: { key: string; raw: string | null; value: HelpProgress } | null = null;

function storageKey(userId: string) {
  return KEY_PREFIX + userId;
}

function readRaw(key: string): string | null {
  try {
    const v = window.localStorage.getItem(key);
    if (v !== null) return v;
  } catch {
    // fall through to memory
  }
  return memory.get(key) ?? null;
}

function parse(raw: string | null): HelpProgress {
  if (!raw) return DEFAULT_PROGRESS;
  try {
    const v = JSON.parse(raw) as Partial<HelpProgress>;
    return {
      welcome: v.welcome === "done" ? "done" : "pending",
      tours: v.tours && typeof v.tours === "object" ? (v.tours as Record<string, number>) : {},
      discoverySeen: Array.isArray(v.discoverySeen) ? v.discoverySeen.filter((x): x is string => typeof x === "string") : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function getSnapshot(userId: string): HelpProgress {
  const key = storageKey(userId);
  const raw = readRaw(key);
  if (cache && cache.key === key && cache.raw === raw) return cache.value;
  cache = { key, raw, value: parse(raw) };
  return cache.value;
}

function write(userId: string, next: HelpProgress | null) {
  const key = storageKey(userId);
  const raw = next ? JSON.stringify(next) : null;
  if (raw === null) memory.delete(key);
  else memory.set(key, raw);
  try {
    if (raw === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, raw);
  } catch {
    // Not persisted across visits; the in-memory copy still applies.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useHelpProgress(userId: string) {
  const progress = useSyncExternalStore(
    subscribe,
    () => getSnapshot(userId),
    () => DEFAULT_PROGRESS
  );

  const update = useCallback(
    (fn: (p: HelpProgress) => HelpProgress) => {
      write(userId, fn(getSnapshot(userId)));
    },
    [userId]
  );

  const reset = useCallback(() => write(userId, null), [userId]);

  return { progress, update, reset };
}

/* ---------- Per-tab session state (survives reloads, not new tabs) ---------- */

const ACTIVE_TOUR_KEY = "mh-dash-help:active-tour";
const WELCOME_LATER_KEY = "mh-dash-help:welcome-later";

export interface ActiveTourState {
  tourId: string;
  index: number;
  /** Indices of steps actually shown, so Back skips over steps that were skipped. */
  history: number[];
  /** 1 = moving forward, -1 = moving back (decides which way to skip a missing step). */
  dir: 1 | -1;
}

export function readActiveTour(): ActiveTourState | null {
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_TOUR_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as ActiveTourState;
    if (typeof v.tourId !== "string" || typeof v.index !== "number" || !Array.isArray(v.history)) return null;
    return { ...v, dir: v.dir === -1 ? -1 : 1 };
  } catch {
    return null;
  }
}

export function writeActiveTour(state: ActiveTourState | null) {
  try {
    if (state) window.sessionStorage.setItem(ACTIVE_TOUR_KEY, JSON.stringify(state));
    else window.sessionStorage.removeItem(ACTIVE_TOUR_KEY);
  } catch {
    // Resume-after-reload just won't work; the tour itself is unaffected.
  }
}

export function welcomeDeferred(): boolean {
  try {
    return window.sessionStorage.getItem(WELCOME_LATER_KEY) === "1";
  } catch {
    return false;
  }
}

export function deferWelcome() {
  try {
    window.sessionStorage.setItem(WELCOME_LATER_KEY, "1");
  } catch {
    // ignore
  }
}
