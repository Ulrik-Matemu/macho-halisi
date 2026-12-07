import { ROUTES as R } from "./routes";
import { DISCOVERY_ITEMS, OPEN_ACCOMMODATION_STEP, OPEN_ITINERARY_STEP, discoverySteps, getDiscoveryItem } from "./discovery";
import type { Tour, TourStep } from "./types";

/**
 * Guided tours. Copy quotes UI labels exactly; if a label, layout or rule
 * changes, update the matching step (and bump the tour's `version` if
 * people who finished it should be offered it again).
 *
 * Steps may only *navigate* (change page or editor tab). Never point
 * `clickBefore` at anything that saves, publishes or deletes.
 */

const EDITORS = ["ADMIN", "EDITOR", "AUTHOR"] as const;
const CAN_EDIT = [...EDITORS];

const ITINERARIES_PAGE = { match: R.itineraries, href: "/dashboard/itineraries" };
const IT_EDITOR = { match: R.itineraryEditor };
const AC_EDITOR = { match: R.accommodationEditor };

/** Control-bar steps shared by the itinerary and accommodation editors. */
function editorBarSteps(page: { match: RegExp }, noun: string): TourStep[] {
  return [
    {
      id: "editor-title",
      page,
      target: "editor-title",
      title: `You're in the ${noun} editor`,
      body: `The title, **status badge** and web address (/slug) of this ${noun} are always visible at the top, even as you scroll.`,
    },
    {
      id: "editor-view-only",
      page,
      target: "editor-view-only",
      roles: ["VIEWER"],
      optional: true,
      title: "View only",
      body: "Your account can look at everything but not change it, so fields are greyed out. Ask an admin if you need edit access.",
    },
    {
      id: "editor-save",
      page,
      target: "editor-save-status",
      roles: CAN_EDIT,
      title: "Autosave: no Save button",
      body: "Changes save about 1.5 seconds after you stop typing. Watch this indicator: **Saving…**, **All changes saved**, **Unsaved changes**, or **Save failed — retry** (click it to retry).\n\nOn a published item it reads **Draft saved (not yet live)**: visitors still see the old version until an admin publishes your changes.",
    },
    {
      id: "editor-status",
      page,
      target: "editor-status-select",
      roles: CAN_EDIT,
      optional: true,
      title: "Ready for review",
      body: "When the work is ready, switch this to **Status: Ready for review**. It saves immediately and tells an admin it's ready to publish.",
    },
    {
      id: "editor-publish",
      page,
      target: "editor-publish",
      roles: ["ADMIN"],
      optional: true,
      title: "Publish",
      body: "Admins publish from here. A readiness checklist appears first; click **Confirm & publish** to put it on the website within moments.",
    },
    {
      id: "editor-archive",
      page,
      target: "editor-archive",
      roles: ["ADMIN"],
      optional: true,
      title: "Archive",
      body: "**Archive** takes a published item off the website but keeps everything; **Publish** again brings it back. Prefer it to the 🗑 Delete icon, which can't be undone.",
    },
    {
      id: "editor-pending",
      page,
      target: "editor-pending-banner",
      optional: true,
      title: "Unpublished changes",
      body: "This item has edits waiting for review. **Review & publish** shows every change as old → new; an admin clicks **Publish changes**. **Discard changes** goes back to the live version.",
    },
    {
      id: "editor-tabs",
      page,
      target: "editor-tabs",
      title: "Sections",
      body: `The ${noun} is split into tabs. Numbers in brackets show how many items each tab holds. Let's look at each one.`,
    },
  ];
}

export const TOURS: Tour[] = [
  // ───────────────────────────── Welcome ─────────────────────────────
  {
    id: "welcome",
    title: "Welcome tour",
    summary: "The essentials: getting around, the Overview page and the three key ideas.",
    version: 1,
    duration: "2 min",
    pages: [R.overview],
    topicId: "key-ideas",
    steps: [
      {
        id: "hello",
        page: { match: R.overview, href: "/dashboard" },
        title: "Welcome to the Macho Halisi dashboard",
        body: "This is where staff manage the safari itineraries, lodges and destinations shown on the website. This short tour shows you around. Use **Next** or the → key; press **Esc** to stop at any time.",
      },
      {
        id: "nav",
        page: { match: R.overview, href: "/dashboard" },
        target: "sidebar-nav",
        targetMobile: "topbar-menu",
        placement: "right",
        title: "Main menu",
        body: "Every section is here: **Overview**, **Itineraries**, **Destinations** and **Accommodations**. On a phone, open it with the ☰ button.",
      },
      {
        id: "nav-admin",
        page: { match: R.overview, href: "/dashboard" },
        target: "nav-enquiries",
        targetMobile: "topbar-menu",
        roles: ["ADMIN"],
        placement: "right",
        title: "Admin sections",
        body: "As an admin you also get **Enquiries** (the number shows how many are still New; it updates every minute), **Analytics**, **Monitoring** and **Users**.",
      },
      {
        id: "breadcrumbs",
        page: { match: R.overview, href: "/dashboard" },
        target: "topbar-breadcrumbs",
        title: "Where you are",
        body: "Breadcrumbs show where you are, e.g. Dashboard › Itineraries › 7-Day Northern Circuit Safari. Click one to go back up.",
      },
      {
        id: "account",
        page: { match: R.overview, href: "/dashboard" },
        target: "user-menu",
        targetMobile: "topbar-menu",
        placement: "right",
        title: "Your account",
        body: "Your email and role are at the bottom of the menu. Click it to **Sign out**.",
      },
      {
        id: "pulse",
        page: { match: R.overview, href: "/dashboard" },
        target: "overview-admin-pulse",
        roles: ["ADMIN"],
        optional: true,
        title: "At a glance",
        body: "New enquiries, visitors in the last 7 days and site status. Click a tile to open that section.",
      },
      {
        id: "counters",
        page: { match: R.overview, href: "/dashboard" },
        target: "overview-counters",
        title: "Your itineraries by status",
        body: "Every itinerary is **Draft**, **In review**, **Published** or **Archived**, and only **Published** ones appear on the website. Click a counter to see that list.",
      },
      {
        id: "attention",
        page: { match: R.overview, href: "/dashboard" },
        target: "overview-needs-attention",
        title: "Needs attention",
        body: "Itineraries waiting for review, and published ones edited since publishing that may need **Publish changes**. Recently edited ones are listed next to it.",
      },
      {
        id: "new",
        page: { match: R.overview, href: "/dashboard" },
        target: "overview-new-itinerary",
        roles: CAN_EDIT,
        optional: true,
        title: "Create an itinerary",
        body: "Start a new safari here. It's created as a **Draft**, so nothing appears on the website until it's published.",
      },
      {
        id: "autosave",
        page: { match: R.overview, href: "/dashboard" },
        roles: CAN_EDIT,
        title: "Autosave and review",
        body: "The editors **save as you type**; there's no Save button. Once something is published, new edits are held as **pending changes** until an admin clicks **Publish changes**, so visitors never see half-finished work.",
      },
      {
        id: "role-editor",
        page: { match: R.overview, href: "/dashboard" },
        roles: ["EDITOR", "AUTHOR"],
        title: "Getting work published",
        body: "You can create and edit everything, but only an admin can publish. When a piece is ready, set its status to **Ready for review** and let an admin know.",
      },
      {
        id: "role-viewer",
        page: { match: R.overview, href: "/dashboard" },
        roles: ["VIEWER"],
        title: "View-only access",
        body: "You can look at every itinerary, accommodation and destination, but not change them. Ask an admin if you need edit access.",
      },
      {
        id: "help",
        page: { match: R.overview, href: "/dashboard" },
        target: "topbar-help",
        placement: "bottom",
        title: "Help is always here",
        body: "Click **?** or press the **?** key for help on the page you're on, step-by-step guides and more tours. Look for **ⓘ** next to fields for quick explanations. Enjoy!",
      },
    ],
  },

  // ───────────────────────────── Itineraries list ─────────────────────────────
  {
    id: "itineraries-list",
    title: "Itineraries list",
    summary: "Filters, the list and quick actions.",
    version: 1,
    duration: "1 min",
    pages: [R.itineraries],
    topicId: "itineraries-list",
    steps: [
      {
        id: "filters",
        page: ITINERARIES_PAGE,
        target: "itineraries-filters",
        title: "Filter by status",
        body: "Show **All**, or only **Draft**, **In review**, **Published** or **Archived** itineraries. Up to 50 are listed per filter.",
      },
      {
        id: "table",
        page: ITINERARIES_PAGE,
        target: "itineraries-table",
        fallbackBody: "There are no itineraries in this view yet. Once there are, each row shows the title and web address, status, nights, price basis and last update.",
        title: "Your itineraries",
        body: "Each row shows the title and web address (/slug), **status**, nights, price basis (\"On request\" or a USD amount) and when it was last updated.",
      },
      {
        id: "edit",
        page: ITINERARIES_PAGE,
        target: "itineraries-row-edit",
        optional: true,
        title: "Open the editor",
        body: "**Edit** opens the full editor (**View** if your account is view-only).",
      },
      {
        id: "admin-actions",
        page: ITINERARIES_PAGE,
        target: "itineraries-row-actions",
        roles: ["ADMIN"],
        optional: true,
        title: "Quick actions",
        body: "Admins can **Publish to live website** (✔, for Draft or In review), **Archive** (published items) or **Delete permanently** (🗑, can't be undone) straight from the list. Each asks you to confirm.",
      },
      {
        id: "new",
        page: ITINERARIES_PAGE,
        target: "itineraries-new",
        roles: CAN_EDIT,
        optional: true,
        title: "New itinerary",
        body: "Creates a **Draft** from a title, nights and pricing, then opens the full editor.",
      },
    ],
  },

  // ───────────────────────────── New itinerary ─────────────────────────────
  {
    id: "new-itinerary",
    title: "Creating an itinerary",
    summary: "The short form that starts a new draft.",
    version: 1,
    duration: "30 sec",
    roles: CAN_EDIT,
    pages: [R.itineraryNew],
    topicId: "itinerary-create",
    steps: [
      {
        id: "title",
        page: { match: R.itineraryNew, href: "/dashboard/itineraries/new" },
        target: "new-itinerary-title",
        title: "Title",
        body: "The headline used everywhere, e.g. *8-Day Serengeti Migration & Ngorongoro Expedition*. The web address is generated from it.",
      },
      {
        id: "pricing",
        page: { match: R.itineraryNew, href: "/dashboard/itineraries/new" },
        target: "new-itinerary-pricing",
        title: "Nights and pricing",
        body: "Set the number of nights. Switch on **Price on request** to show \"Enquire\" instead of a price (the current house style), or enter a starting price per person in USD. The 7 nights / USD 4,500 shown are just examples.",
      },
      {
        id: "submit",
        page: { match: R.itineraryNew, href: "/dashboard/itineraries/new" },
        target: "new-itinerary-submit",
        title: "Create & open editor",
        body: "Creates the itinerary as a **Draft** (not public) and opens the editor, where everything else autosaves.",
      },
    ],
  },

  // ───────────────────────────── Itinerary editor ─────────────────────────────
  {
    id: "itinerary-editor",
    title: "Itinerary editor",
    summary: "Autosave, status, publishing and all six tabs.",
    version: 1,
    duration: "3 min",
    pages: [R.itineraryEditor, R.itineraries],
    topicId: "editor-top-bar",
    steps: [
      OPEN_ITINERARY_STEP,
      ...editorBarSteps(IT_EDITOR, "itinerary"),
      {
        id: "tab-overview",
        page: IT_EDITOR,
        clickBefore: "itinerary-tab-overview",
        target: "itinerary-slug",
        title: "Overview: the web address",
        body: "The **URL slug** is the page address (/itineraries/<slug>). Changing the title doesn't change it; changing the slug **breaks old links** shared on WhatsApp, Google and the website footer.",
      },
      {
        id: "booking",
        page: IT_EDITOR,
        target: "itinerary-booking-availability",
        title: "Overview: booking availability",
        body: "The **Available / Limited / Fully booked** badge shown on cards and the itinerary page.",
      },
      {
        id: "price",
        page: IT_EDITOR,
        target: "itinerary-price-on-request",
        title: "Overview: price",
        body: "**Price on request** shows \"Enquire\" on the website. Turn it off to enter a starting price per person (USD). Publishing needs one or the other.",
      },
      {
        id: "tab-days",
        page: IT_EDITOR,
        clickBefore: "itinerary-tab-days",
        target: "itinerary-day-card",
        fallbackBody: "This itinerary has no days yet. **Add day** builds the day-by-day programme, and **at least one day is required before publishing**. Each day has a title, lodge, activities, narrative, an optional map pin and photo.",
        title: "Days: the programme",
        body: "Each day has a title, lodge, activities (press Enter after each), narrative and optional extras. Use ↑ / ↓ to reorder. **At least one day is required before publishing.**\n\nType repeated lodge names identically: consecutive days at the same lodge are combined on the website (\"3 nights\").",
      },
      {
        id: "day-pin",
        page: IT_EDITOR,
        target: "itinerary-day-map-pin",
        optional: true,
        title: "Days: map pin",
        body: "Where this day sits on the website's journey map. Use **Pick on map** or **Use <destination>**; left empty, it falls back to the **first** linked destination.",
      },
      {
        id: "add-day",
        page: IT_EDITOR,
        target: "itinerary-add-day",
        roles: CAN_EDIT,
        optional: true,
        title: "Days: add a day",
        body: "Adds the next day to the end. Days renumber automatically when you move or delete one.",
      },
      {
        id: "tab-destinations",
        page: IT_EDITOR,
        clickBefore: "itinerary-tab-destinations",
        target: "itinerary-destinations-grid",
        fallbackBody: "Pick the parks and places this safari visits. They appear as tags, link to the matching destination guide, and supply fallback map pins.",
        title: "Destinations",
        body: "Click cards to select the parks and places this safari visits. They become tags on the website, link to the matching destination guide and supply fallback map pins.",
      },
      {
        id: "destinations-add",
        page: IT_EDITOR,
        target: "itinerary-destinations-actions",
        title: "Destinations: add or manage",
        body: "**Add new** creates a destination (saved immediately; names **can't be changed later**, so check spelling). **Manage coordinates** opens the Destinations page in a new tab.",
      },
      {
        id: "tab-inclusions",
        page: IT_EDITOR,
        clickBefore: "itinerary-tab-inclusions",
        target: "itinerary-inclusions",
        title: "Inclusions & notes",
        body: "What the package covers and doesn't (press Enter after each item), plus travel guidelines.",
      },
      {
        id: "route-map",
        page: IT_EDITOR,
        target: "itinerary-route-map-switch",
        title: "Interactive route map",
        body: "Shows or hides the built-in journey map on the public page. Turn it off while day pins aren't ready; the plain Route map URL is shown instead.",
      },
      {
        id: "tab-gallery",
        page: IT_EDITOR,
        clickBefore: "itinerary-tab-gallery",
        target: "gallery-upload",
        targetMobile: "itinerary-tab-gallery",
        title: "Gallery: upload",
        body: "Click or drag a photo here, **one at a time**: JPEG, PNG, WebP or AVIF up to 10 MB.",
      },
      {
        id: "gallery-grid",
        page: IT_EDITOR,
        target: "gallery-grid",
        optional: true,
        title: "Gallery: hero and alt text",
        body: "Click ☆ **Set as hero image** for the cover photo (otherwise the first photo is used), edit **Alt text** for accessibility and Google, and use ← / → to reorder. On published items new photos show **Pending** until changes are published.",
      },
      {
        id: "tab-availability",
        page: IT_EDITOR,
        clickBefore: "itinerary-tab-availability",
        target: "itinerary-availability-intro",
        title: "Availability",
        body: "Optional dated periods such as *1 Jun – 31 Oct: Available — Peak migration season*.\n\n**Heads-up:** unlike everything else, availability changes **go live within about 5 minutes, without review**, even on published itineraries.",
      },
      {
        id: "done",
        page: IT_EDITOR,
        clickBefore: "itinerary-tab-overview",
        target: "editor-tabs",
        title: "That's the editor",
        body: "Finished? Set the status to **Ready for review** (or, as an admin, **Publish**). Find this and every other guide under Help (?).",
      },
    ],
  },

  // ───────────────────────────── Accommodations ─────────────────────────────
  {
    id: "accommodations",
    title: "Accommodations",
    summary: "The list and the five editor tabs for lodges and properties.",
    version: 1,
    duration: "2 min",
    pages: [R.accommodations, R.accommodationEditor],
    topicId: "accommodation-editor",
    steps: [
      {
        id: "intro",
        page: { match: R.accommodations, href: "/dashboard/accommodations" },
        skipIfOn: R.accommodationEditor,
        target: "accommodations-filters",
        title: "The company's own properties",
        body: "Accommodations are properties such as **Kudu Lodge & Campsite** and **Oasis Residence**, shown at /accommodations on the website. They work like itineraries: same statuses, autosave, review and publishing. (The 120+ partner Camps & Lodges pages are part of the website code, not managed here.)",
      },
      {
        id: "new",
        page: { match: R.accommodations, href: "/dashboard/accommodations" },
        skipIfOn: R.accommodationEditor,
        target: "accommodations-new",
        roles: CAN_EDIT,
        optional: true,
        title: "New accommodation",
        body: "Name, location, type, service tier, optional stars and a price (or Price on request), then **Create draft**.",
      },
      OPEN_ACCOMMODATION_STEP,
      ...editorBarSteps(AC_EDITOR, "accommodation"),
      {
        id: "name",
        page: AC_EDITOR,
        clickBefore: "accommodation-tab-details",
        target: "accommodation-name",
        title: "Details: name",
        body: "**Careful renaming Kudu Lodge or Oasis Residence:** the Lake Manyara and Ngorongoro guides list them under \"Where to stay\" only because their names contain \"Kudu\" or \"Oasis Residence\".",
      },
      {
        id: "classification",
        page: AC_EDITOR,
        target: "accommodation-classification",
        title: "Details: type, tier and stars",
        body: "How the property is categorised on the website: Type (Lodge, Tented Camp…), Service tier (Budget to Luxury) and an optional star rating.",
      },
      {
        id: "map",
        page: AC_EDITOR,
        target: "accommodation-map",
        title: "Details: map coordinates",
        body: "Latitude and longitude (or **Pick on map**, when available) power the map on the property page.",
      },
      {
        id: "price",
        page: AC_EDITOR,
        target: "accommodation-price",
        title: "Details: price",
        body: "**Price on request**, or a **Price per night (USD)**. Publishing needs a name, a location and one of these.",
      },
      {
        id: "amenities",
        page: AC_EDITOR,
        clickBefore: "accommodation-tab-amenities",
        target: "accommodation-amenities",
        title: "Description & amenities",
        body: "The main narrative for the property page, and amenities such as Wi-Fi, Pool or Full board (press Enter after each).",
      },
      {
        id: "spaces",
        page: AC_EDITOR,
        clickBefore: "accommodation-tab-spaces",
        target: "accommodation-spaces-add",
        targetMobile: "accommodation-tab-spaces",
        title: "Rooms & spaces",
        body: "**Add space** for each room type, campsite, dining area, spa or meeting room. The website groups them by type; use ↑ ↓ to order them.",
      },
      {
        id: "extras",
        page: AC_EDITOR,
        clickBefore: "accommodation-tab-extras",
        target: "accommodation-activities",
        title: "Activities & nearby",
        body: "Activities offered (grouped as Wildlife Safari Excursions, Cultural Experiences or Guided Walks & Outdoor Activities) and nearby places with distances.",
      },
      {
        id: "gallery",
        page: AC_EDITOR,
        clickBefore: "accommodation-tab-gallery",
        target: "gallery-upload",
        targetMobile: "accommodation-tab-gallery",
        title: "Gallery",
        body: "Works exactly like the itinerary gallery: upload one photo at a time, write alt text, pick the ☆ hero and reorder.",
      },
      {
        id: "done",
        page: AC_EDITOR,
        clickBefore: "accommodation-tab-details",
        target: "editor-tabs",
        title: "All set",
        body: "When it's ready, set the status to **Ready for review** (or, as an admin, **Publish**).",
      },
    ],
  },

  // ───────────────────────────── Destinations ─────────────────────────────
  {
    id: "destinations",
    title: "Destinations catalogue",
    summary: "Map pins and popup blurbs for every park and place.",
    version: 1,
    duration: "1 min",
    pages: [R.destinations],
    topicId: "destinations",
    steps: [
      {
        id: "search",
        page: { match: R.destinations, href: "/dashboard/destinations" },
        target: "destinations-search",
        title: "The shared catalogue",
        body: "Every destination that itineraries can link to. Search to find one. New ones are added from an itinerary's **Destinations** tab; names can't be changed here.",
      },
      {
        id: "card",
        page: { match: R.destinations, href: "/dashboard/destinations" },
        target: "destinations-card",
        fallbackBody: "No destinations yet. Add the first one from an itinerary's Destinations tab.",
        title: "Map pin",
        body: "Latitude and longitude set the pin. Any itinerary day without its own pin uses the pin of the itinerary's **first linked destination**, so accurate pins keep the journey maps right.",
      },
      {
        id: "pick",
        page: { match: R.destinations, href: "/dashboard/destinations" },
        target: "destinations-pick-map",
        roles: CAN_EDIT,
        optional: true,
        title: "Pick on map",
        body: "Search for a place or click the map instead of typing coordinates.",
      },
      {
        id: "blurb",
        page: { match: R.destinations, href: "/dashboard/destinations" },
        target: "destinations-blurb",
        optional: true,
        title: "Map popup blurb",
        body: "One short line (up to 280 characters) shown when visitors click the pin, e.g. \"Home to the Great Migration\".",
      },
      {
        id: "save",
        page: { match: R.destinations, href: "/dashboard/destinations" },
        target: "destinations-save",
        roles: CAN_EDIT,
        optional: true,
        title: "Save each card",
        body: "Unlike the editors, this page doesn't autosave: click **Save** on the card. Changes reach the website within about 5 minutes.",
      },
    ],
  },

  // ───────────────────────────── Enquiries ─────────────────────────────
  {
    id: "enquiries",
    title: "Enquiries inbox",
    summary: "Filtering, opening, bulk actions and exports.",
    version: 1,
    duration: "2 min",
    roles: ["ADMIN"],
    pages: [R.enquiries],
    topicId: "enquiries-inbox",
    steps: [
      {
        id: "intro",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        title: "Every trip request lands here",
        body: "Each enquiry from the website appears here with a reference like MH-3F9A2C1B, and an alert email goes to the company inbox. Guests are promised a reply **within 24 hours**.",
      },
      {
        id: "filter",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        target: "enquiries-filter",
        title: "Filter by status",
        body: "The inbox opens on **New**. Counts show how many are in each status: New → In progress → Responded → Closed.",
      },
      {
        id: "search",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        target: "enquiries-search",
        title: "Search",
        body: "Find an enquiry by the guest's name, email or phone.",
      },
      {
        id: "failed",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        target: "enquiries-failed-banner",
        optional: true,
        title: "Failed alert emails",
        body: "Some alert emails couldn't be sent. The enquiries are safe; **Show only these**, open each and click **Resend email**, or just handle them here.",
      },
      {
        id: "table",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        target: "enquiries-table",
        fallbackBody: "Nothing in this view right now (\"Inbox zero\"). Try the **All** filter to see older enquiries.",
        title: "The list",
        body: "When it arrived, who, which trip, where they came from, status and the **Email alert** state. Tick the boxes to **Set status**, **Export** or **Delete** several at once. 20 per page.",
      },
      {
        id: "open",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        target: "enquiries-row-open",
        optional: true,
        title: "Open an enquiry",
        body: "👁 opens the full details: contact buttons (email, call, WhatsApp), the message, pages they viewed, and **Status** and **Staff notes** (internal only). Click **Save changes** after updating.",
      },
      {
        id: "menu",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        target: "enquiries-row-menu",
        optional: true,
        title: "Quick actions",
        body: "The ⋯ menu changes the status, replies by email or WhatsApp, copies the email or reference, or downloads a PDF without opening the enquiry.",
      },
      {
        id: "export",
        page: { match: R.enquiries, href: "/dashboard/enquiries" },
        target: "enquiries-export",
        title: "Export",
        body: "Download what the inbox currently shows (filter + search) as PDF or Excel, choosing the columns. Exports contain personal data; handle them carefully.",
      },
    ],
  },

  // ───────────────────────────── Analytics ─────────────────────────────
  {
    id: "analytics",
    title: "Analytics",
    summary: "Time ranges, key figures, charts and live visitors.",
    version: 1,
    duration: "1 min",
    roles: ["ADMIN"],
    pages: [R.analytics],
    topicId: "analytics",
    steps: [
      {
        id: "range",
        page: { match: R.analytics, href: "/dashboard/analytics" },
        target: "analytics-range",
        title: "Pick a time range",
        body: "24 hours, 7, 30 or 90 days. Cookieless and privacy-friendly: staff visits are never counted.",
      },
      {
        id: "kpis",
        page: { match: R.analytics, href: "/dashboard/analytics" },
        target: "analytics-kpis",
        title: "Key figures",
        body: "Each is compared with the previous period of the same length. Hover or tap **ⓘ** on a figure for exactly what it measures, e.g. Bounce rate (visits that saw only one page; lower is better).",
      },
      {
        id: "traffic",
        page: { match: R.analytics, href: "/dashboard/analytics" },
        target: "analytics-chart-toggle",
        title: "Chart styles",
        body: "Switch a chart between styles here. Your choice is remembered in this browser.",
      },
      {
        id: "sources",
        page: { match: R.analytics, href: "/dashboard/analytics" },
        target: "analytics-sources",
        title: "Where visitors come from",
        body: "Referrers (Google, Instagram, \"(direct)\"…), UTM source and Campaign. Tag marketing links with ?utm_source=…&utm_campaign=… to see them here.",
      },
      {
        id: "funnel",
        page: { match: R.analytics, href: "/dashboard/analytics" },
        target: "analytics-funnel",
        title: "Enquiry funnel",
        body: "Sessions that opened an enquiry form → got past step 1 → submitted.",
      },
      {
        id: "realtime",
        page: { match: R.analytics, href: "/dashboard/analytics" },
        target: "analytics-realtime",
        title: "Right now",
        body: "Visitors active in the last 5 minutes and the pages they're on. Refreshes every 30 seconds.",
      },
      {
        id: "export",
        page: { match: R.analytics, href: "/dashboard/analytics" },
        target: "analytics-export",
        title: "Export",
        body: "Turn the selected range into a PDF or Excel report.",
      },
    ],
  },

  // ───────────────────────────── Monitoring ─────────────────────────────
  {
    id: "monitoring",
    title: "Monitoring",
    summary: "Is the website healthy, and when to call the developer.",
    version: 1,
    duration: "1 min",
    roles: ["ADMIN"],
    pages: [R.monitoring],
    topicId: "monitoring",
    steps: [
      {
        id: "status",
        page: { match: R.monitoring, href: "/dashboard/monitoring" },
        target: "monitoring-status",
        fallbackBody: "Monitoring data is still loading or unavailable. The status banner at the top says whether everything is operational, degraded or down.",
        title: "Status at a glance",
        body: "**All systems operational**, **Partially degraded** (a key page or the database is failing), **Outage detected** (website or API failing), or **Monitor silent** (no check for 15+ minutes: tell your developer). Refreshes every minute.",
      },
      {
        id: "uptime",
        page: { match: R.monitoring, href: "/dashboard/monitoring" },
        target: "monitoring-uptime",
        optional: true,
        title: "Uptime",
        body: "Website, key pages, API and database: up or down, response time, uptime % and a 90-day bar (green fine, amber some failures, red significant).",
      },
      {
        id: "incidents",
        page: { match: R.monitoring, href: "/dashboard/monitoring" },
        target: "monitoring-incidents",
        optional: true,
        title: "Incidents",
        body: "Problems in the last 30 days and how long they lasted. A brief blip can just be the server waking up; repeated or long ones should go to your developer.",
      },
      {
        id: "vitals",
        page: { match: R.monitoring, href: "/dashboard/monitoring" },
        target: "monitoring-vitals",
        optional: true,
        title: "Page speed for real visitors",
        body: "Core Web Vitals rated Good, Needs work or Poor. Hover **ⓘ** for what LCP, INP, CLS, FCP and TTFB mean.",
      },
      {
        id: "errors",
        page: { match: R.monitoring, href: "/dashboard/monitoring" },
        target: "monitoring-errors",
        optional: true,
        title: "Errors",
        body: "Technical errors from browsers and the server: useful to forward to your developer.",
      },
    ],
  },

  // ───────────────────────────── Users ─────────────────────────────
  {
    id: "users",
    title: "Staff accounts",
    summary: "Creating accounts, roles, resets and deactivation.",
    version: 1,
    duration: "1 min",
    roles: ["ADMIN"],
    pages: [R.users],
    topicId: "users",
    steps: [
      {
        id: "new",
        page: { match: R.users, href: "/dashboard/users" },
        target: "users-new",
        title: "New user",
        body: "Opens a form for email, a temporary password (8+ characters) and role. Share the details privately; they set up two-factor authentication at first sign-in.",
      },
      {
        id: "role",
        page: { match: R.users, href: "/dashboard/users" },
        target: "users-role",
        targetMobile: "users-table",
        title: "Roles",
        body: "Change someone's role here. It saves **immediately with no confirmation** and takes full effect within about 15 minutes. You can't change your own.",
      },
      {
        id: "actions",
        page: { match: R.users, href: "/dashboard/users" },
        target: "users-row-actions",
        title: "Resets and deactivation",
        body: "🔑 **Reset password**, ↺ **Reset MFA** (lost phone; shown for enrolled users) and **Deactivate account** (blocks sign-in; accounts can't be deleted). Keep **at least two active admins**.",
      },
    ],
  },
];

/** "Discover hidden features": every discovery item the role can use, chained into one tour. */
function buildDiscoverTour(): Tour {
  const steps: TourStep[] = [];
  for (const item of DISCOVERY_ITEMS) {
    for (const s of discoverySteps(item)) {
      steps.push({ ...s, id: `${item.id}:${s.id}`, roles: s.roles ?? item.roles, optional: s.waitFor ? s.optional : true });
    }
  }
  return {
    id: "discover",
    title: "Discover hidden features",
    summary: "Time-savers that are easy to miss: review diffs, day pins, bulk actions, exports and more.",
    version: 1,
    duration: "2 min",
    pages: [],
    topicId: "using-help",
    steps,
  };
}

export const DISCOVER_TOUR = buildDiscoverTour();

const DISCOVERY_PREFIX = "discovery:";

export function discoveryTourId(itemId: string): string {
  return DISCOVERY_PREFIX + itemId;
}

/** Looks up a tour by id, including the single-feature "Show me" tours for discovery items. */
export function getTour(id: string): Tour | undefined {
  if (id === DISCOVER_TOUR.id) return DISCOVER_TOUR;
  if (id.startsWith(DISCOVERY_PREFIX)) {
    const item = getDiscoveryItem(id.slice(DISCOVERY_PREFIX.length));
    if (!item) return undefined;
    return { id, title: item.title, summary: item.body, version: 1, duration: "", pages: [], roles: item.roles, steps: discoverySteps(item) };
  }
  return TOURS.find((t) => t.id === id);
}
