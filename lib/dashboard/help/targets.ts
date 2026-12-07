/**
 * Every element a tour step, discovery beacon or help link can point at.
 *
 * Mark an element with `{...anchor("key")}` (renders `data-tour="key"`), or
 * pass the key to a component's `tourId` prop. Tours reference these keys
 * through the `TourTarget` type, so a typo is a compile error, and
 * `npm run check:help` fails if a key is declared here but never placed on
 * an element.
 *
 * Several elements may share a key (e.g. every row's Edit button, or the
 * desktop table and its mobile card twin): the tour engine uses the first
 * one that is actually visible on screen.
 */
export const TOUR_TARGETS = [
  // Shell
  "sidebar-nav",
  "nav-overview",
  "nav-itineraries",
  "nav-destinations",
  "nav-accommodations",
  "nav-enquiries",
  "nav-analytics",
  "nav-monitoring",
  "nav-users",
  "user-menu",
  "topbar-menu",
  "topbar-breadcrumbs",
  "topbar-help",

  // Overview
  "overview-new-itinerary",
  "overview-admin-pulse",
  "overview-counters",
  "overview-needs-attention",
  "overview-recent",

  // Itineraries list + create
  "itineraries-new",
  "itineraries-filters",
  "itineraries-table",
  "itineraries-row-edit",
  "itineraries-row-actions",
  "new-itinerary-title",
  "new-itinerary-pricing",
  "new-itinerary-submit",

  // Shared editor chrome (itinerary + accommodation editors)
  "editor-title",
  "editor-save-status",
  "editor-status-select",
  "editor-view-only",
  "editor-publish",
  "editor-archive",
  "editor-pending-banner",
  "editor-tabs",

  // Itinerary editor tabs
  "itinerary-tab-overview",
  "itinerary-tab-days",
  "itinerary-tab-destinations",
  "itinerary-tab-inclusions",
  "itinerary-tab-gallery",
  "itinerary-tab-availability",
  "itinerary-slug",
  "itinerary-booking-availability",
  "itinerary-price-on-request",
  "itinerary-add-day",
  "itinerary-day-card",
  "itinerary-day-map-pin",
  "itinerary-day-hero",
  "itinerary-destinations-actions",
  "itinerary-destinations-grid",
  "itinerary-inclusions",
  "itinerary-route-map-switch",
  "itinerary-availability-intro",
  "itinerary-availability-add",

  // Galleries (itinerary + accommodation)
  "gallery-upload",
  "gallery-grid",

  // Accommodations
  "accommodations-new",
  "accommodations-filters",
  "accommodations-table",
  "accommodations-row-edit",
  "accommodations-row-actions",
  "accommodation-tab-details",
  "accommodation-tab-amenities",
  "accommodation-tab-spaces",
  "accommodation-tab-extras",
  "accommodation-tab-gallery",
  "accommodation-name",
  "accommodation-classification",
  "accommodation-map",
  "accommodation-price",
  "accommodation-amenities",
  "accommodation-spaces-add",
  "accommodation-activities",

  // Destinations
  "destinations-search",
  "destinations-card",
  "destinations-pick-map",
  "destinations-blurb",
  "destinations-save",

  // Enquiries
  "enquiries-export",
  "enquiries-filter",
  "enquiries-search",
  "enquiries-failed-banner",
  "enquiries-table",
  "enquiries-row-open",
  "enquiries-row-menu",
  "enquiries-pagination",

  // Analytics
  "analytics-range",
  "analytics-export",
  "analytics-kpis",
  "analytics-traffic",
  "analytics-chart-toggle",
  "analytics-pages",
  "analytics-sources",
  "analytics-funnel",
  "analytics-realtime",

  // Monitoring
  "monitoring-range",
  "monitoring-export",
  "monitoring-status",
  "monitoring-uptime",
  "monitoring-incidents",
  "monitoring-api",
  "monitoring-vitals",
  "monitoring-errors",
  "monitoring-system",

  // Users
  "users-new",
  "users-table",
  "users-role",
  "users-row-actions",
] as const;

export type TourTarget = (typeof TOUR_TARGETS)[number];

/** Spread onto any element (or component that forwards props) to make it a tour anchor. */
export function anchor(key: TourTarget): { "data-tour": TourTarget } {
  return { "data-tour": key };
}

export function targetSelector(key: TourTarget): string {
  return `[data-tour="${key}"]`;
}

/** True when the element takes up space on screen (not display:none, not inside a hidden/collapsed parent). */
export function isElementVisible(el: Element): boolean {
  const anyEl = el as HTMLElement & { checkVisibility?: (opts?: object) => boolean };
  if (typeof anyEl.checkVisibility === "function" && !anyEl.checkVisibility({ visibilityProperty: true })) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/** First on-screen element for a key, or null. */
export function findVisibleTarget(key: TourTarget): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(targetSelector(key));
  for (const node of nodes) {
    if (isElementVisible(node)) return node;
  }
  return null;
}
