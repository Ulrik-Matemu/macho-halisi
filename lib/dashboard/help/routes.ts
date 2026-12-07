/**
 * Route matchers for the in-dashboard help system (tours, "On this page"
 * topics, discovery beacons). Pathnames only — query strings such as
 * `?status=DRAFT` never reach these.
 */
export const ROUTES = {
  overview: /^\/dashboard\/?$/,
  itineraries: /^\/dashboard\/itineraries\/?$/,
  itineraryNew: /^\/dashboard\/itineraries\/new\/?$/,
  itineraryEditor: /^\/dashboard\/itineraries\/(?!new\/?$)[^/]+\/?$/,
  accommodations: /^\/dashboard\/accommodations\/?$/,
  accommodationNew: /^\/dashboard\/accommodations\/new\/?$/,
  accommodationEditor: /^\/dashboard\/accommodations\/(?!new\/?$)[^/]+\/?$/,
  destinations: /^\/dashboard\/destinations\/?$/,
  enquiries: /^\/dashboard\/enquiries\/?$/,
  analytics: /^\/dashboard\/analytics\/?$/,
  monitoring: /^\/dashboard\/monitoring\/?$/,
  users: /^\/dashboard\/users\/?$/,
  /** Any page inside the dashboard shell. */
  any: /^\/dashboard(\/|$)/,
} as const;

export type RouteKey = keyof typeof ROUTES;
