"use client";

import { createContext, useContext } from "react";
import type { AuthUser, UserRole } from "@/lib/auth/types";
import type { ActiveTourState, HelpProgress } from "@/lib/dashboard/help/storage";

export interface HelpContextValue {
  user: AuthUser;
  role: UserRole;
  progress: HelpProgress;
  resetProgress: () => void;
  markDiscoverySeen: (id: string) => void;
  markWelcomeDone: () => void;

  helpOpen: boolean;
  helpTopicId: string | null;
  openHelp: (topicId?: string) => void;
  closeHelp: () => void;

  activeTour: ActiveTourState | null;
  startTour: (tourId: string) => void;
  /** Ends the running tour. `completed` records it as finished. */
  endTour: (completed: boolean) => void;
  nextStep: () => void;
  prevStep: () => void;
  /** Moves past a step that can't be shown, without adding it to Back history. */
  skipStep: (dir: 1 | -1) => void;

  notify: (message: string) => void;
}

export const HelpContext = createContext<HelpContextValue | null>(null);

export function useHelp(): HelpContextValue {
  const ctx = useContext(HelpContext);
  if (!ctx) throw new Error("useHelp must be used inside <HelpProvider>");
  return ctx;
}

/** For components (like InfoTip inside Field) that may also render outside the dashboard shell. */
export function useHelpOptional(): HelpContextValue | null {
  return useContext(HelpContext);
}
