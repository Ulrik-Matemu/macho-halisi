import { ROUTES as R } from "./routes";
import type { DiscoveryItem, TourStep } from "./types";

/** Shared "go open an itinerary first" step, reused by tours and discovery items that live inside the editor. */
export const OPEN_ITINERARY_STEP: TourStep = {
  id: "open-itinerary",
  page: { match: R.itineraries, href: "/dashboard/itineraries" },
  skipIfOn: R.itineraryEditor,
  target: "itineraries-row-edit",
  waitFor: { match: R.itineraryEditor },
  title: "Open an itinerary",
  body: "Click **Edit** on any itinerary (**View** if you have view-only access). The tour carries on inside the editor. Nothing is changed by opening it.",
  fallbackBody: "There are no itineraries to open yet. Create one with **New itinerary**, then start this tour again from Help (?).",
};

export const OPEN_ACCOMMODATION_STEP: TourStep = {
  id: "open-accommodation",
  page: { match: R.accommodations, href: "/dashboard/accommodations" },
  skipIfOn: R.accommodationEditor,
  target: "accommodations-row-edit",
  waitFor: { match: R.accommodationEditor },
  title: "Open an accommodation",
  body: "Click **Edit** on any property (**View** if you have view-only access). The tour carries on inside the editor.",
  fallbackBody: "There are no accommodations to open yet. Create one with **New accommodation**, then start this tour again from Help (?).",
};

/**
 * Feature discovery: lesser-known features, shown as a pulsing dot on the
 * feature until the user has seen it, listed under "What's new" in the Help
 * Center, and chained together as the "Discover hidden features" tour.
 *
 * To announce a new feature: add an entry here with today's date as `since`,
 * add its anchor to targets.ts and the component, and run `npm run check:help`.
 */
export const DISCOVERY_ITEMS: DiscoveryItem[] = [
  {
    id: "help-shortcut",
    title: "Help is one key away",
    body: "Press **?** on any page (or click this button) for help on the page you're on, guided tours and what's new.",
    since: "2026-12-07",
    target: "topbar-help",
    page: { match: R.any },
    placement: "bottom",
  },
  {
    id: "review-changes",
    title: "See exactly what changed before it goes live",
    body: "When you edit a published item, the save indicator reads **Draft saved (not yet live)** and a banner appears. **Review & publish** lists every change as old → new, so an admin can check it before clicking **Publish changes**.",
    since: "2026-12-07",
    roles: ["ADMIN", "EDITOR", "AUTHOR"],
    target: "editor-save-status",
    page: { match: R.itineraryEditor },
    prelude: [OPEN_ITINERARY_STEP],
  },
  {
    id: "day-map-pins",
    title: "Pin each day on the journey map",
    body: "Each day can have its own map pin. Click **Pick on map** or **Use <destination>** to copy a linked destination's pin, so the route line on the website follows the real journey.",
    since: "2026-12-07",
    roles: ["ADMIN", "EDITOR", "AUTHOR"],
    target: "itinerary-day-map-pin",
    page: { match: R.itineraryEditor },
    prelude: [
      OPEN_ITINERARY_STEP,
      {
        id: "days-tab",
        page: { match: R.itineraryEditor },
        clickBefore: "itinerary-tab-days",
        target: "itinerary-tab-days",
        optional: true,
        title: "The Days tab",
        body: "Day map pins live on each day card in the **Days** tab.",
      },
    ],
  },
  {
    id: "day-hero-photo",
    title: "A different photo for each day",
    body: "Choose one of the itinerary's gallery photos to head each day, or **None** to let the website rotate through the gallery.",
    since: "2026-12-07",
    roles: ["ADMIN", "EDITOR", "AUTHOR"],
    target: "itinerary-day-hero",
    page: { match: R.itineraryEditor },
    prelude: [
      OPEN_ITINERARY_STEP,
      {
        id: "days-tab-hero",
        page: { match: R.itineraryEditor },
        clickBefore: "itinerary-tab-days",
        target: "itinerary-tab-days",
        optional: true,
        title: "The Days tab",
        body: "Day photos are chosen on each day card in the **Days** tab.",
      },
    ],
  },
  {
    id: "enquiry-bulk",
    title: "Work on several enquiries at once",
    body: "Tick the boxes on the left of the list (or the header box for the whole page). A toolbar appears to **Set status**, **Export** or **Delete** them together.",
    since: "2026-12-07",
    roles: ["ADMIN"],
    target: "enquiries-table",
    page: { match: R.enquiries, href: "/dashboard/enquiries" },
  },
  {
    id: "enquiry-quick-actions",
    title: "Quick actions on every enquiry",
    body: "The **⋯** menu on each row lets you change the status, reply by email or WhatsApp, copy the reference, or download a one-page PDF, without opening the enquiry.",
    since: "2026-12-07",
    roles: ["ADMIN"],
    target: "enquiries-row-menu",
    page: { match: R.enquiries, href: "/dashboard/enquiries" },
  },
  {
    id: "chart-types",
    title: "Switch chart styles",
    body: "Every chart has a style toggle (line, dotted, bar or pie, depending on the chart). Your choice is remembered in this browser.",
    since: "2026-12-07",
    roles: ["ADMIN"],
    target: "analytics-chart-toggle",
    page: { match: R.analytics, href: "/dashboard/analytics" },
  },
  {
    id: "export-reports",
    title: "Export to PDF or Excel",
    body: "**Export** turns the selected time range into a PDF or Excel report: pick the sections, chart style or table only, then download or print. Enquiries and Monitoring have the same button.",
    since: "2026-12-07",
    roles: ["ADMIN"],
    target: "analytics-export",
    page: { match: R.analytics, href: "/dashboard/analytics" },
  },
];

export function getDiscoveryItem(id: string): DiscoveryItem | undefined {
  return DISCOVERY_ITEMS.find((d) => d.id === id);
}

/** The steps "Show me" runs for one item: its prelude, then the spotlight. */
export function discoverySteps(item: DiscoveryItem): TourStep[] {
  return [
    ...(item.prelude ?? []),
    {
      id: `discover-${item.id}`,
      page: item.page,
      target: item.target,
      placement: item.placement,
      roles: item.roles,
      title: item.title,
      body: item.body,
      fallbackBody: `${item.body}\n\nThis isn't on screen right now (the list may be empty, or the feature isn't available on this setup).`,
    },
  ];
}
