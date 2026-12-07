import type { UserRole } from "@/lib/auth/types";
import type { TourTarget } from "./targets";

export type Placement = "auto" | "top" | "bottom" | "left" | "right";

/** Where a step lives. If the current page doesn't match, the engine navigates to `href`; without an `href` (e.g. a specific itinerary's editor) the step is skipped. */
export interface PageRef {
  match: RegExp;
  href?: string;
}

export interface TourStep {
  id: string;
  title: string;
  /** Plain text; `**bold**` is supported. Blank lines separate paragraphs. */
  body: string;
  /** Element to spotlight. Omit for a centred card. */
  target?: TourTarget;
  /** Used when `target` isn't visible (e.g. the sidebar on phones → the ☰ button). */
  targetMobile?: TourTarget;
  placement?: Placement;
  /** Only shown to these roles. */
  roles?: UserRole[];
  page?: PageRef;
  /** Clicked before looking for the target — used to switch editor tabs. Never anything that saves or deletes. */
  clickBefore?: TourTarget;
  /** Leaves the spotlit element clickable and advances once the user lands on a matching page. */
  waitFor?: { match: RegExp };
  /** Skipped when the user is already on a matching page (e.g. "open an itinerary" while already in one). */
  skipIfOn?: RegExp;
  /** Skipped silently when the target isn't on screen (empty lists, conditional banners). */
  optional?: boolean;
  /** Shown instead of `body`, as a centred card, when a required target is missing. */
  fallbackBody?: string;
}

export interface Tour {
  id: string;
  title: string;
  summary: string;
  /** Bump when the tour changes enough that people who finished it should be offered it again. */
  version: number;
  roles?: UserRole[];
  /** Pages this tour is "about" — drives the Help Center's "On this page" section. */
  pages: RegExp[];
  /** Approximate length shown in the Help Center, e.g. "2 min". */
  duration: string;
  /** Help topic to suggest at the end. */
  topicId?: string;
  steps: TourStep[];
}

export type Block =
  | { t: "p"; text: string }
  | { t: "steps"; items: string[] }
  | { t: "list"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "note" | "tip" | "warning"; text: string };

export interface Topic {
  id: string;
  title: string;
  section: TopicSection;
  /** One-line description shown in lists and search results. */
  summary: string;
  roles?: UserRole[];
  /** Pages where this topic appears under "On this page". */
  pages: RegExp[];
  keywords: string[];
  tourId?: string;
  blocks: Block[];
}

export type TopicSection =
  | "Getting started"
  | "Itineraries"
  | "Accommodations"
  | "Destinations"
  | "Enquiries"
  | "Analytics & monitoring"
  | "Users"
  | "Good to know";

export interface Tip {
  /** Short heading shown in bold at the top of the tooltip. */
  title: string;
  text: string;
  /** Help Center topic opened by "Learn more". */
  topicId?: string;
}

export interface DiscoveryItem {
  id: string;
  title: string;
  body: string;
  /** ISO date the feature was announced; newest first in "What's new". */
  since: string;
  roles?: UserRole[];
  /** The element the beacon sits on and the tour spotlights. */
  target: TourTarget;
  page: PageRef;
  /** Steps run before the spotlight step by "Show me" (e.g. open an itinerary first). */
  prelude?: TourStep[];
  placement?: Placement;
}

export function roleAllowed(roles: UserRole[] | undefined, role: UserRole): boolean {
  return !roles || roles.includes(role);
}
