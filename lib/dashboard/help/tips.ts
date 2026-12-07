import type { Tip } from "./types";

/**
 * ⓘ tooltip copy, in one place so wording can be checked and changed
 * without hunting through components. Keep every statement true to the
 * current UI and backend; when a label or behaviour changes, update the
 * matching tip (and docs/04-admin-dashboard-guide.md).
 */
const TIPS_DATA = {
  // ── Editors (itinerary + accommodation) ───────────────────────────────
  "save-status": {
    title: "Autosave",
    text: "Changes save about 1.5 seconds after you stop typing; there is no Save button. \"Draft saved (not yet live)\" means the item is published and your edits wait for an admin to publish them. If you see \"Save failed — retry\", click it.",
    topicId: "editor-top-bar",
  },
  "status-select": {
    title: "Draft or Ready for review",
    text: "Choose \"Ready for review\" to tell an admin the work is ready to go live. It saves immediately. Only admins can publish.",
    topicId: "publishing",
  },
  "url-slug": {
    title: "Changing the web address",
    text: "The slug is the page's address: /itineraries/<slug>. Changing the title does not change it. Changing the slug breaks old links (WhatsApp shares, Google results, footer links), so only change it if you must.",
    topicId: "itinerary-tab-overview",
  },
  "accommodation-slug": {
    title: "Changing the web address",
    text: "The slug is the property page's address. Changing it breaks existing links to the page.",
    topicId: "accommodation-editor",
  },
  "price-on-request": {
    title: "Price on request",
    text: "On: the website shows \"Enquire\" instead of a price (the current house style). Off: you must enter a starting price. Publishing needs one or the other.",
  },
  "booking-availability": {
    title: "Booking availability badge",
    text: "The Available / Limited / Fully booked badge on cards and the itinerary page. It's separate from the dated periods in the Availability tab.",
    topicId: "itinerary-tab-overview",
  },
  "day-lodge": {
    title: "Type lodge names identically",
    text: "Consecutive days with exactly the same lodge name are combined on the website (for example \"3 nights\"), so spell repeated stays the same way.",
    topicId: "itinerary-tab-days",
  },
  "day-map-pin": {
    title: "Day map pin",
    text: "Sets where this day appears on the website's journey map. Type coordinates, use Pick on map, or click \"Use <destination>\". Left empty, the day uses the first destination linked in the Destinations tab.",
    topicId: "itinerary-tab-days",
  },
  "day-hero-photo": {
    title: "Day hero photo",
    text: "Pick one of this itinerary's gallery photos to head this day, or None to let the website rotate through the gallery. Upload photos in the Gallery tab first.",
    topicId: "itinerary-tab-days",
  },
  "day-highlight": {
    title: "Signature moment",
    text: "Gives this day special emphasis on the public itinerary page.",
  },
  "destination-names": {
    title: "Check the spelling first",
    text: "Destination names can't be changed or deleted from the dashboard once created. Use standard park names (e.g. \"Serengeti National Park\") so the itinerary links to the matching destination guide.",
    topicId: "itinerary-tab-destinations",
  },
  "route-map-switch": {
    title: "Interactive journey map",
    text: "Shows or hides the built-in map on the public page. Turn it off while map pins aren't ready; the plain Route map URL link is shown instead.",
    topicId: "itinerary-tab-inclusions",
  },
  "gallery-hero": {
    title: "Hero image",
    text: "Click the ☆ on a photo to make it the cover used on cards and at the top of the page. If none is chosen, the first photo is used. Photos: JPEG, PNG, WebP or AVIF, up to 10 MB, one at a time.",
    topicId: "itinerary-tab-gallery",
  },
  "gallery-pending": {
    title: "Pending, Pending removal, Edited",
    text: "On published items photo changes wait for review. Pending = new and not public yet. Pending removal = still public until changes are published (↺ undoes it). Edited = reordered or re-captioned.",
    topicId: "editing-published",
  },
  "availability-live": {
    title: "Goes live without review",
    text: "Availability periods save immediately and appear on the public page within about 5 minutes, even on published itineraries. There is no review step.",
    topicId: "itinerary-tab-availability",
  },
  "accommodation-name": {
    title: "Renaming Kudu Lodge or Oasis Residence",
    text: "The Lake Manyara and Ngorongoro guides list these two lodges at the top of \"Where to stay\" only because their names contain \"Kudu\" or \"Oasis Residence\". Keep those words in the name.",
    topicId: "accommodation-editor",
  },
  "linked-destination": {
    title: "Linked destination",
    text: "Optionally ties the property to a destination from the catalogue.",
  },
  // ── Destinations ──────────────────────────────────────────────────────
  "destination-blurb": {
    title: "Map popup blurb",
    text: "One short line (up to 280 characters) shown when visitors click the pin. Click Save on the card; changes reach the website within about 5 minutes.",
    topicId: "destinations",
  },
  "destination-coordinates": {
    title: "Why coordinates matter",
    text: "Any itinerary day without its own map pin uses the pin of the itinerary's first linked destination, so accurate destination pins keep journey maps correct.",
    topicId: "destinations",
  },
  // ── Overview ──────────────────────────────────────────────────────────
  "needs-attention": {
    title: "Needs attention",
    text: "Itineraries marked In review, plus published itineraries edited since they were published (they may be waiting for Publish changes).",
    topicId: "overview-page",
  },
  // ── Enquiries ─────────────────────────────────────────────────────────
  "enquiry-email-alert": {
    title: "Email alert",
    text: "Sent = delivered to the mail server. Sending = in progress. Failed = the alert email couldn't be sent (the enquiry itself is safe; open it and click Resend email). Not sent = email isn't configured on the server.",
    topicId: "enquiries-inbox",
  },
  "enquiry-status": {
    title: "Suggested workflow",
    text: "New → In progress (someone is on it) → Responded (you've replied; the first time records the response time) → Closed (booked, declined or inactive).",
    topicId: "enquiries-working",
  },
  "enquiry-notes": {
    title: "Staff notes",
    text: "Internal only, never shown to the guest. Click Save changes after editing.",
  },
  // ── Analytics ─────────────────────────────────────────────────────────
  "kpi-visitors": { title: "Unique visitors", text: "Different people, counted per day for privacy (no cookies). Dashboard visits are never counted.", topicId: "analytics" },
  "kpi-pageviews": { title: "Pageviews", text: "Pages opened on the public website.", topicId: "analytics" },
  "kpi-sessions": { title: "Sessions", text: "Visits. A visit ends after 30 minutes of inactivity.", topicId: "analytics" },
  "kpi-bounce": { title: "Bounce rate", text: "Share of visits that viewed only one page. Lower is better.", topicId: "analytics" },
  "kpi-avg-session": { title: "Avg. session", text: "Average length of a visit.", topicId: "analytics" },
  "kpi-pages-session": { title: "Pages / session", text: "Average number of pages viewed per visit.", topicId: "analytics" },
  "kpi-enquiries": {
    title: "Enquiries",
    text: "Enquiries received in the period. Includes visitors whose browser sends Do Not Track (they aren't in the funnel).",
    topicId: "analytics",
  },
  "kpi-conversion": { title: "Enquiry conversion", text: "Enquiries ÷ sessions for the period.", topicId: "analytics" },
  "analytics-compare": {
    title: "Comparisons",
    text: "Each figure is compared with the previous period of the same length (e.g. last 7 days vs the 7 days before).",
    topicId: "analytics",
  },
  // ── Monitoring ────────────────────────────────────────────────────────
  "monitoring-status": {
    title: "Status banner",
    text: "Outage = the website or API is failing. Partially degraded = a key page or the database check is failing. \"Monitor silent\" = no check for over 15 minutes; tell your developer. A brief Down then recovery can just be the server waking up.",
    topicId: "monitoring",
  },
  "web-vitals": {
    title: "Core Web Vitals",
    text: "Real visitors' page speed. LCP = main content load time, INP = responsiveness, CLS = layout jumpiness, FCP = first content, TTFB = server response. Rated Good, Needs work or Poor.",
    topicId: "monitoring",
  },
  // ── Users ─────────────────────────────────────────────────────────────
  "user-role": {
    title: "Changing a role",
    text: "Saved immediately, with no confirmation, and takes full effect within about 15 minutes. You can't change your own role.",
    topicId: "users",
  },
  "user-mfa": {
    title: "MFA",
    text: "Enrolled = the person has set up their authenticator app. Not enrolled = they haven't finished their first sign-in. Reset MFA (lost phone) makes them scan a new QR code next time.",
    topicId: "users",
  },
  "user-temp-password": {
    title: "Temporary password",
    text: "At least 8 characters. Send it with the dashboard address through a private channel; the person sets up two-factor authentication on first sign-in.",
    topicId: "users",
  },
} satisfies Record<string, Tip>;

export type TipId = keyof typeof TIPS_DATA;
export const TIPS: Record<TipId, Tip> = TIPS_DATA;
