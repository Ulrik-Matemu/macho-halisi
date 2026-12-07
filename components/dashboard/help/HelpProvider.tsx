"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AuthUser } from "@/lib/auth/types";
import { readActiveTour, useHelpProgress, writeActiveTour, type ActiveTourState } from "@/lib/dashboard/help/storage";
import { getTour } from "@/lib/dashboard/help/tours";
import { HelpContext, type HelpContextValue } from "./help-context";
import { isTypingTarget } from "./useFocusTrap";
import TourOverlay from "./TourOverlay";
import HelpPanel from "./HelpPanel";
import WelcomeModal from "./WelcomeModal";
import DiscoveryLayer from "./DiscoveryLayer";

const DISCOVERY_PREFIX = "discovery:";

/**
 * Owns all in-dashboard help state: the Help Center panel, the running
 * tour, the welcome offer, discovery beacons and the `?` shortcut. Mounted
 * once by DashboardShell (after sign-in), so it survives client-side
 * navigation between dashboard pages — which is what lets a tour cross pages.
 */
export default function HelpProvider({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const { progress, update, reset } = useHelpProgress(user.id);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpTopicId, setHelpTopicId] = useState<string | null>(null);
  // Only ever mounted client-side (the shell shows a spinner until auth resolves), so sessionStorage is safe here.
  const [activeTour, setActiveTour] = useState<ActiveTourState | null>(() => readActiveTour());
  const [notice, setNotice] = useState<string | null>(null);
  // Bumped per tour start so the overlay remounts with clean state.
  const [tourSession, setTourSession] = useState(0);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    writeActiveTour(activeTour);
  }, [activeTour]);

  const notify = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 6000);
  }, []);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    []
  );

  const markDiscoverySeen = useCallback(
    (id: string) => update((p) => (p.discoverySeen.includes(id) ? p : { ...p, discoverySeen: [...p.discoverySeen, id] })),
    [update]
  );

  const markWelcomeDone = useCallback(() => update((p) => (p.welcome === "done" ? p : { ...p, welcome: "done" })), [update]);

  const openHelp = useCallback((topicId?: string) => {
    setHelpTopicId(topicId ?? null);
    setHelpOpen(true);
  }, []);

  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    setHelpTopicId(null);
  }, []);

  const startTour = useCallback(
    (tourId: string) => {
      if (!getTour(tourId)) return;
      const focused = document.activeElement;
      returnFocusRef.current = focused instanceof HTMLElement && focused !== document.body ? focused : null;
      setHelpOpen(false);
      setHelpTopicId(null);
      if (tourId.startsWith(DISCOVERY_PREFIX)) markDiscoverySeen(tourId.slice(DISCOVERY_PREFIX.length));
      setTourSession((n) => n + 1);
      setActiveTour({ tourId, index: 0, history: [], dir: 1 });
    },
    [markDiscoverySeen]
  );

  const endTour = useCallback(
    (completed: boolean) => {
      const current = activeTour;
      setActiveTour(null);
      if (!current) return;
      const tour = getTour(current.tourId);
      if (tour && completed && !tour.id.startsWith(DISCOVERY_PREFIX)) {
        update((p) => ({ ...p, tours: { ...p.tours, [tour.id]: tour.version } }));
      }
      if (current.tourId === "welcome") {
        markWelcomeDone();
        notify(completed ? "You're all set. Press ? anytime for help, tours and tips." : "Tour closed. Restart it anytime from Help (?).");
      } else if (tour && !tour.id.startsWith(DISCOVERY_PREFIX)) {
        notify(completed ? `“${tour.title}” tour complete. More tours are under Help (?).` : "Tour closed. Restart it anytime from Help (?).");
      }
      const el = returnFocusRef.current;
      returnFocusRef.current = null;
      if (el && el.isConnected) el.focus();
    },
    [activeTour, update, markWelcomeDone, notify]
  );

  const nextStep = useCallback(() => setActiveTour((a) => (a ? { ...a, history: [...a.history, a.index], index: a.index + 1, dir: 1 } : a)), []);

  const prevStep = useCallback(
    () =>
      setActiveTour((a) => {
        if (!a || a.history.length === 0) return a;
        const history = a.history.slice(0, -1);
        return { ...a, history, index: a.history[a.history.length - 1], dir: -1 };
      }),
    []
  );

  const skipStep = useCallback((dir: 1 | -1) => setActiveTour((a) => (a ? { ...a, index: a.index + dir, dir } : a)), []);

  // `?` toggles the Help Center — except while typing, during a tour, or over another dialog.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "?" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target) || activeTour) return;
      if (helpOpen) {
        e.preventDefault();
        closeHelp();
        return;
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      e.preventDefault();
      openHelp();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeTour, helpOpen, openHelp, closeHelp]);

  const value = useMemo<HelpContextValue>(
    () => ({
      user,
      role: user.role,
      progress,
      resetProgress: reset,
      markDiscoverySeen,
      markWelcomeDone,
      helpOpen,
      helpTopicId,
      openHelp,
      closeHelp,
      activeTour,
      startTour,
      endTour,
      nextStep,
      prevStep,
      skipStep,
      notify,
    }),
    [user, progress, reset, markDiscoverySeen, markWelcomeDone, helpOpen, helpTopicId, openHelp, closeHelp, activeTour, startTour, endTour, nextStep, prevStep, skipStep, notify]
  );

  return (
    <HelpContext.Provider value={value}>
      {children}
      <DiscoveryLayer />
      <WelcomeModal />
      <HelpPanel />
      {activeTour && <TourOverlay key={tourSession} />}
      <div aria-live="polite" role="status" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[58] pointer-events-none px-4 w-full max-w-md">
        {notice && (
          <div
            className="animate-in fade-in rounded-lg px-4 py-3 text-sm shadow-2xl text-center"
            style={{ background: "var(--dash-surface-2)", border: "1px solid var(--dash-border-strong)", color: "var(--dash-text)" }}
          >
            {notice}
          </div>
        )}
      </div>
    </HelpContext.Provider>
  );
}
