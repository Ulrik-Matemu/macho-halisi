import { ROUTES as R } from "./routes";
import type { Topic } from "./types";

/**
 * Help Center articles. Source of truth: docs/04-admin-dashboard-guide.md,
 * checked against the components each article describes. Button and field
 * names are quoted exactly as they appear in the UI — when a label or a
 * behaviour changes, update the article here AND doc 04 in the same change.
 */
export const TOPICS: Topic[] = [
  // ───────────────────────────── Getting started ─────────────────────────────
  {
    id: "key-ideas",
    title: "Three ideas that make everything easy",
    section: "Getting started",
    summary: "Status, autosave, and review before going live.",
    pages: [R.overview],
    keywords: ["status", "draft", "published", "autosave", "save", "review", "basics", "start"],
    tourId: "welcome",
    blocks: [
      {
        t: "steps",
        items: [
          "**Status.** Every itinerary and accommodation is **Draft**, **In review**, **Published** or **Archived**. Only **Published** items appear on the public website.",
          "**Autosave.** The editors save as you type (about 1.5 seconds after you stop). There's no Save button; watch the save indicator at the top of the editor.",
          "**Review before going live.** Once something is published, new edits are saved as **pending changes**. Visitors keep seeing the old version until an admin reviews them and clicks **Publish changes**.",
        ],
      },
    ],
  },
  {
    id: "roles",
    title: "What your role can do",
    section: "Getting started",
    summary: "Admin, Editor, Author and Viewer permissions.",
    pages: [R.overview, R.users],
    keywords: ["role", "permission", "admin", "editor", "author", "viewer", "access", "view only", "can't"],
    blocks: [
      {
        t: "table",
        head: ["You can…", "Admin", "Editor", "Author", "Viewer"],
        rows: [
          ["See itineraries, accommodations, destinations", "✓", "✓", "✓", "✓"],
          ["Create and edit itineraries and accommodations", "✓", "✓", "✓", "—"],
          ["Upload and arrange photos", "✓", "✓", "✓", "—"],
          ["Add destinations and set their map pins", "✓", "✓", "✓", "—"],
          ["Mark work \"Ready for review\"", "✓", "✓", "✓", "—"],
          ["Publish, publish changes, archive, delete", "✓", "—", "—", "—"],
          ["Enquiries, Analytics, Monitoring, Users", "✓", "—", "—", "—"],
        ],
      },
      { t: "note", text: "Editors and Authors currently have exactly the same permissions. Viewers see a **View only** label in the editors." },
    ],
  },
  {
    id: "navigation",
    title: "Finding your way around",
    section: "Getting started",
    summary: "Sidebar, breadcrumbs, your account and the Help button.",
    pages: [R.any],
    keywords: ["menu", "sidebar", "navigation", "breadcrumb", "sign out", "logout", "account", "phone", "mobile"],
    tourId: "welcome",
    blocks: [
      {
        t: "list",
        items: [
          "**Left sidebar** (on phones: the ☰ button at the top left): Overview, Itineraries, Destinations, Accommodations, and for admins Enquiries, Analytics, Monitoring and Users.",
          "**Enquiries badge:** the number next to Enquiries is how many enquiries are still **New**. It updates every minute.",
          "**Breadcrumbs** at the top show where you are and are clickable.",
          "**Your account** is at the bottom of the sidebar: your email, your role, and **Sign out**.",
          "**Help** is the ? button at the top right (or press the ? key): topics, guided tours and what's new.",
        ],
      },
    ],
  },
  {
    id: "signing-in",
    title: "Signing in, two-factor and signing out",
    section: "Getting started",
    summary: "Authenticator codes, staying signed in, and login problems.",
    pages: [],
    keywords: ["login", "sign in", "password", "2fa", "mfa", "authenticator", "code", "locked", "lost phone", "qr", "sign out"],
    blocks: [
      {
        t: "p",
        text: "Every sign-in needs your email, password and a 6-digit code from your authenticator app (Google Authenticator, Microsoft Authenticator, Authy, 1Password…). On first sign-in you scan a QR code; finish that within **5 minutes** of entering your password.",
      },
      { t: "p", text: "You stay signed in as long as you use the dashboard at least once every **7 days**." },
      { t: "p", text: "To sign out, click your email at the bottom of the sidebar, then **Sign out**." },
      {
        t: "table",
        head: ["Message", "What to do"],
        rows: [
          ["Invalid email or password", "Check caps lock and try again."],
          ["Too many login attempts…", "Wait 15 minutes."],
          ["This account is temporarily locked…", "Wait 15 minutes, or ask an admin to reset your password."],
          ["This account has been deactivated…", "Ask an admin to reactivate it."],
          ["Invalid verification code", "Use the newest code; set your phone's clock to automatic."],
          ["Lost or new phone", "Ask an admin to Reset MFA for you, then set it up again."],
        ],
      },
      { t: "tip", text: "There's no \"change my own password\" screen yet; an admin sets passwords from Users." },
    ],
  },
  {
    id: "overview-page",
    title: "The Overview page",
    section: "Getting started",
    summary: "Counters, Needs attention, Recently edited and admin tiles.",
    pages: [R.overview],
    keywords: ["overview", "home", "welcome", "counters", "needs attention", "recently edited", "tiles", "pulse"],
    tourId: "welcome",
    blocks: [
      {
        t: "list",
        items: [
          "**New itinerary** button (not shown to Viewers).",
          "**Admin tiles** (admins only): New enquiries, Visitors (last 7 days) and Site status (Operational, N checks failing, Monitor silent or Not set up). Click a tile to open that section.",
          "**Itinerary counters:** Total, Draft, In review, Published, Archived. Click one to see that list.",
          "**Needs attention:** itineraries In review, or Published ones edited since publishing (possibly waiting for Publish changes).",
          "**Recently edited:** the 5 most recently changed itineraries.",
        ],
      },
    ],
  },

  // ───────────────────────────── Itineraries ─────────────────────────────
  {
    id: "itineraries-list",
    title: "The itineraries list",
    section: "Itineraries",
    summary: "Filters, columns and quick actions.",
    pages: [R.itineraries],
    keywords: ["list", "filter", "itineraries", "table", "edit", "view", "actions"],
    tourId: "itineraries-list",
    blocks: [
      { t: "p", text: "Itineraries are the safari packages at /itineraries on the website; the four most recently published are featured on the homepage." },
      {
        t: "list",
        items: [
          "**Filter buttons:** All · Draft · In review · Published · Archived.",
          "Each row shows the title and web address (/slug), status, duration (nights), price basis (\"On request\" or a USD amount), last update and actions.",
          "**Edit** (or **View** for Viewers) opens the editor.",
          "Admins also see quick icons: ✔ Publish to live website (Draft or In review), Archive (Published) and Delete permanently.",
        ],
      },
      { t: "note", text: "The list shows up to 50 itineraries per filter." },
    ],
  },
  {
    id: "itinerary-create",
    title: "Creating a new itinerary",
    section: "Itineraries",
    summary: "Title, nights and pricing, then the full editor.",
    pages: [R.itineraryNew, R.itineraries],
    keywords: ["new", "create", "add", "itinerary", "safari", "price", "nights"],
    tourId: "new-itinerary",
    roles: ["ADMIN", "EDITOR", "AUTHOR"],
    blocks: [
      {
        t: "steps",
        items: [
          "Click **New itinerary**.",
          "Fill in the **Itinerary title** (required) and **Duration (nights)**.",
          "Under **Pricing structure**, switch on **Price on request** to show \"Enquire\" instead of a price (the current house style), or leave it off and enter **Starting price per person (USD)**.",
          "Click **Create & open editor**. It's created as a **Draft** (not public), and its web address is generated from the title.",
        ],
      },
      { t: "tip", text: "The form pre-fills 7 nights and USD 4,500 as examples. Change them, or switch on Price on request." },
    ],
  },
  {
    id: "editor-top-bar",
    title: "Editor top bar: saving and status",
    section: "Itineraries",
    summary: "The save indicator, status dropdown and admin buttons.",
    pages: [R.itineraryEditor, R.accommodationEditor],
    keywords: ["save", "saving", "autosave", "unsaved", "save failed", "retry", "status", "ready for review", "draft saved", "not yet live"],
    tourId: "itinerary-editor",
    blocks: [
      {
        t: "table",
        head: ["Save indicator", "Meaning"],
        rows: [
          ["Saving…", "Your change is being saved."],
          ["All changes saved", "Done."],
          ["Draft saved (not yet live)", "The item is published; your edits are pending review."],
          ["Unsaved changes", "It will save in a moment."],
          ["Save failed — retry", "Click it to try again (see Troubleshooting)."],
        ],
      },
      {
        t: "p",
        text: "**Status dropdown** (Draft and In review items only): **Status: Draft** or **Status: Ready for review**. Choosing Ready for review tells an admin it's ready to go live; it saves immediately.",
      },
      { t: "p", text: "Admins also see **Publish** (when not published), **Archive** (when published) and the 🗑 **Delete** icon." },
      { t: "warning", text: "If you close the tab while something is unsaved, the browser asks you to confirm. Wait for **All changes saved** before leaving." },
    ],
  },
  {
    id: "itinerary-tab-overview",
    title: "Itinerary editor: Overview tab",
    section: "Itineraries",
    summary: "Title, web address, summary, nights, availability badge, price.",
    pages: [R.itineraryEditor],
    keywords: ["title", "slug", "url", "web address", "summary", "overview", "nights", "booking availability", "price on request", "starting price"],
    tourId: "itinerary-editor",
    blocks: [
      {
        t: "table",
        head: ["Field", "On the website"],
        rows: [
          ["Itinerary title", "The headline everywhere the itinerary appears."],
          ["URL slug", "The web address /itineraries/<slug>. Only letters, numbers and hyphens (other characters become -)."],
          ["Executive summary / overview narrative", "The introduction on the itinerary page and cards."],
          ["Duration (nights)", "\"N nights\" on cards and the page."],
          ["Booking availability", "The badge: Available, Limited or Fully booked."],
          ["Price on request", "On: shows \"Enquire\". Off: shows the Starting price per person (USD)."],
        ],
      },
      {
        t: "warning",
        text: "Changing the title does **not** change the web address; changing the **URL slug** does, and old links (WhatsApp shares, Google results, the four itineraries in the website footer) stop working. Tell your developer if you change one so the footer can be updated.",
      },
    ],
  },
  {
    id: "itinerary-tab-days",
    title: "Itinerary editor: Days tab",
    section: "Itineraries",
    summary: "Building the day-by-day programme, map pins and day photos.",
    pages: [R.itineraryEditor],
    keywords: ["days", "day", "add day", "lodge", "accommodation", "activities", "narrative", "map pin", "latitude", "longitude", "pick on map", "hero photo", "highlight", "signature", "reorder"],
    tourId: "itinerary-editor",
    blocks: [
      { t: "p", text: "**At least one day is required before publishing.** Click **Add day**; each day card has:" },
      {
        t: "list",
        items: [
          "**Day title / route highlight**, e.g. Arusha to Tarangire National Park — Land of Giants.",
          "**Accommodation / lodge.** Consecutive days with exactly the same lodge name are combined on the website (\"3 nights\"), so type names identically.",
          "**Activities:** type one and press Enter (or a comma) after each; click × to remove.",
          "**Day narrative & wildlife encounters.**",
          "**Map pin** (optional): Latitude and Longitude, **Pick on map**, or **Use <destination name>** to copy a linked destination's pin. Empty pins fall back to the **first** destination linked in the Destinations tab.",
          "**Hero photo** (optional): one of the itinerary's gallery photos, or **None** to rotate through the gallery. Upload photos in the Gallery tab first.",
          "**Highlight this day** gives it special emphasis on the website.",
        ],
      },
      { t: "p", text: "Use ↑ / ↓ to move a day and 🗑 to delete it. Days renumber automatically." },
      { t: "tip", text: "Give each day its own map pin for an accurate route line. Days without a pin all use the first destination, so multi-park trips look clustered." },
    ],
  },
  {
    id: "itinerary-tab-destinations",
    title: "Itinerary editor: Destinations tab",
    section: "Itineraries",
    summary: "Choosing the parks and places a safari visits.",
    pages: [R.itineraryEditor],
    keywords: ["destinations", "parks", "select", "add new", "create destination", "manage coordinates", "tags", "guide"],
    tourId: "itinerary-editor",
    blocks: [
      {
        t: "list",
        items: [
          "Click a destination card to select or deselect it (a tick appears). Use the search box to filter.",
          "**Add new** → type a name → **Create**. It's saved immediately and selected.",
          "**Manage coordinates** opens the Destinations page in a new tab.",
          "**Clear selections** removes them all.",
        ],
      },
      {
        t: "p",
        text: "Selected destinations appear as tags on cards and the page, link to the matching destination guide, supply the fallback map pins, and list this itinerary under \"safaris that visit here\" on that guide.",
      },
      {
        t: "note",
        text: "A destination links to a guide page only if its name matches one (e.g. \"Serengeti National Park\" matches the Serengeti guide). Names **can't be changed or deleted** from the dashboard, so check spelling before clicking Create.",
      },
    ],
  },
  {
    id: "itinerary-tab-inclusions",
    title: "Itinerary editor: Inclusions & notes tab",
    section: "Itineraries",
    summary: "Inclusions, exclusions, travel guidelines and the route map.",
    pages: [R.itineraryEditor],
    keywords: ["inclusions", "exclusions", "travel guidelines", "route map", "map url", "interactive map", "journey map"],
    tourId: "itinerary-editor",
    blocks: [
      {
        t: "table",
        head: ["Section", "Use"],
        rows: [
          ["Package inclusions", "What's covered (park fees, vehicle, guide…). Press Enter after each item."],
          ["Package exclusions", "What's not covered (flights, visa, tips, insurance…)."],
          ["Travel guidelines", "Luggage limits, clothing, visas, vaccinations."],
          ["Route map URL", "Optional link to an external map, shown as a plain link."],
          ["Show interactive route map", "Shows or hides the built-in journey map. Turn it off if map pins aren't ready; the plain link is shown instead."],
        ],
      },
    ],
  },
  {
    id: "itinerary-tab-gallery",
    title: "Gallery: photos, alt text and the hero image",
    section: "Itineraries",
    summary: "Uploading, ordering, captions and the cover photo.",
    pages: [R.itineraryEditor, R.accommodationEditor],
    keywords: ["gallery", "photo", "image", "upload", "hero", "cover", "alt text", "caption", "reorder", "delete photo", "pending", "10mb"],
    tourId: "itinerary-editor",
    blocks: [
      {
        t: "steps",
        items: [
          "Click the upload area or drag a photo onto it. Upload **one photo at a time**: JPEG, PNG, WebP or AVIF, up to **10 MB**. Alt text is pre-filled from the file name.",
          "Edit the **Alt text** (a short description for visually impaired visitors and Google); it saves when you click away.",
          "Use ← / → to change a photo's position.",
          "Click ☆ **Set as hero image** for the cover photo on cards and at the top of the page. The current one is marked **Hero**; with none chosen, the first photo is used.",
          "Click 🗑 **Delete image** to remove one.",
        ],
      },
      {
        t: "p",
        text: "On **published** items, photo changes wait for review: **Pending** (new, not public yet), **Pending removal** (still public until changes are published; ↺ Undo removal keeps it), **Edited** (reordered or re-captioned).",
      },
    ],
  },
  {
    id: "itinerary-tab-availability",
    title: "Itinerary editor: Availability tab",
    section: "Itineraries",
    summary: "Dated periods such as peak season, and why they go live at once.",
    pages: [R.itineraryEditor],
    keywords: ["availability", "period", "season", "dates", "limited", "fully booked", "note", "peak"],
    tourId: "itinerary-editor",
    blocks: [
      {
        t: "p",
        text: "Optional **dated periods** shown on the itinerary page, e.g. 1 Jun – 31 Oct: Available — Peak migration season. Separate from the Booking availability badge in Overview.",
      },
      {
        t: "list",
        items: [
          "Under **Add period**, choose Start date, End date, Status (Available, Limited, Fully booked) and an optional Note (up to 280 characters), then click **Add period**.",
          "Edit an existing period's dates or note (saves when you click away) or status (saves immediately). Delete it with 🗑.",
          "Itinerary cards show the period covering today, or the next upcoming one.",
        ],
      },
      { t: "warning", text: "Unlike everything else, availability changes **go live immediately** (within about 5 minutes), even on published itineraries. There's no review step." },
    ],
  },
  {
    id: "publishing",
    title: "Publishing (admins)",
    section: "Itineraries",
    summary: "The readiness checklist and what non-admins do instead.",
    pages: [R.itineraryEditor, R.itineraries, R.accommodationEditor, R.accommodations],
    keywords: ["publish", "go live", "live", "checklist", "confirm", "can't publish", "ready for review"],
    blocks: [
      {
        t: "steps",
        items: [
          "Open the itinerary and click **Publish** (or use ✔ in the list).",
          "Check the readiness checklist: valid title, at least one day, and a starting price or Price on Request.",
          "Click **Confirm & publish** (from the list: **Confirm publish**). It appears on the website within moments.",
        ],
      },
      { t: "p", text: "If something's missing, an error explains what, e.g. \"Itinerary must have at least one day defined before publishing\"." },
      { t: "note", text: "Not an admin? Set the status to **Ready for review** and let an admin know. Accommodations need a name, a location, and a price per night or Price on request." },
    ],
  },
  {
    id: "editing-published",
    title: "Editing something that's already live",
    section: "Itineraries",
    summary: "Pending changes, Review & publish, and Discard changes.",
    pages: [R.itineraryEditor, R.accommodationEditor],
    keywords: ["published", "pending", "unpublished changes", "review & publish", "publish changes", "discard", "live version", "not yet live"],
    tourId: "itinerary-editor",
    blocks: [
      {
        t: "steps",
        items: [
          "Edit as normal. The indicator shows **Draft saved (not yet live)** and a banner says \"You have unpublished changes — visitors are still seeing the live version.\"",
          "Click **Review & publish** to see every change as old → new.",
          "**Admins** click **Publish changes** to make them live. Non-admins see a note that only an admin can publish these changes; let an admin know.",
          "To abandon the changes, click **Discard changes**. The editor reloads the live version and staged photo uploads are removed.",
        ],
      },
      { t: "note", text: "There's only ever **one** set of pending changes per item; later edits by anyone add to it." },
    ],
  },
  {
    id: "archive-delete",
    title: "Archiving and deleting (admins)",
    section: "Itineraries",
    summary: "Taking something off the website, temporarily or for good.",
    pages: [R.itineraryEditor, R.itineraries, R.accommodationEditor, R.accommodations],
    keywords: ["archive", "delete", "remove", "unpublish", "restore", "permanent"],
    roles: ["ADMIN"],
    blocks: [
      { t: "p", text: "**Archive** removes it from the website but keeps everything. To bring it back, open it and click **Publish** again." },
      {
        t: "p",
        text: "**Delete** removes it **permanently** with its days, photos and links. This can't be undone. Enquiries that referred to it are kept but lose the itinerary link.",
      },
      { t: "tip", text: "Prefer Archive over Delete unless you're sure." },
    ],
  },

  // ───────────────────────────── Accommodations ─────────────────────────────
  {
    id: "accommodation-create",
    title: "Accommodations and creating one",
    section: "Accommodations",
    summary: "Company properties at /accommodations, and the create form.",
    pages: [R.accommodations, R.accommodationNew],
    keywords: ["accommodation", "lodge", "property", "kudu", "oasis", "new accommodation", "create", "type", "tier", "star"],
    tourId: "accommodations",
    blocks: [
      {
        t: "p",
        text: "Accommodations are the company's own properties (e.g. **Kudu Lodge & Campsite**, **Oasis Residence**) shown at /accommodations and under \"OUR LODGES\" in the website menu. They work like itineraries: same statuses, autosave, review step, publish, archive and delete.",
      },
      {
        t: "p",
        text: "Click **New accommodation** and fill in Name, Location (human-readable), Type, Service tier, optional Star rating, and **Price on request** or **Price per night (USD)**. Click **Create draft**.",
      },
      { t: "note", text: "The Camps & Lodges pages (/camps-lodges, over 120 partner properties) are **not** managed here; they're part of the website's code." },
    ],
  },
  {
    id: "accommodation-editor",
    title: "Accommodation editor tabs",
    section: "Accommodations",
    summary: "Details, Description & amenities, Rooms & spaces, Activities & nearby, Gallery.",
    pages: [R.accommodationEditor],
    keywords: ["details", "amenities", "rooms", "spaces", "activities", "nearby", "map coordinates", "elevation", "sleeps", "tagline", "linked destination"],
    tourId: "accommodations",
    blocks: [
      {
        t: "list",
        items: [
          "**Details:** Name, Tagline, Web address (slug; changing it breaks links), Type, Service tier, Star rating, Location, Elevation (m), Sleeps (guests), Linked destination, Map coordinates (or Pick on map), Price on request / Price per night (USD).",
          "**Description & amenities:** the main narrative, and amenities (press Enter after each).",
          "**Rooms & spaces:** **Add space** for each room type, campsite, dining area, spa or meeting room: Name, Type, Capacity, Tagline, Description, Features. Use ↑ ↓ to order and 🗑 to remove.",
          "**Activities & nearby:** activities (Name, Group, Description) and nearby places (Name, Distance (km), Description).",
          "**Gallery:** the same as the itinerary gallery.",
        ],
      },
      { t: "p", text: "Publishing needs a **name**, a **location**, and a **price per night** or **Price on request**." },
      {
        t: "warning",
        text: "Don't rename Kudu Lodge or Oasis Residence casually: the Lake Manyara and Ngorongoro guides show them at the top of \"Where to stay\" only because their names contain \"Kudu\" or \"Oasis Residence\".",
      },
    ],
  },

  // ───────────────────────────── Destinations ─────────────────────────────
  {
    id: "destinations",
    title: "Destinations catalogue",
    section: "Destinations",
    summary: "Map pins and popup blurbs shared by every itinerary.",
    pages: [R.destinations],
    keywords: ["destination", "map", "pin", "coordinates", "latitude", "longitude", "blurb", "popup", "pick on map", "rename destination"],
    tourId: "destinations",
    blocks: [
      {
        t: "list",
        items: [
          "**Latitude** and **Longitude**: the map pin. Type numbers (e.g. −2.3333 and 34.8333) or use **Pick on map**.",
          "**Map popup blurb**: one short line (up to 280 characters) shown when visitors click the pin.",
          "Click **Save** on that destination's card; it shows **Saved** briefly.",
        ],
      },
      {
        t: "p",
        text: "Any itinerary day without its own pin uses the pin of the itinerary's first linked destination. Changes reach the website within about 5 minutes.",
      },
      {
        t: "note",
        text: "New destinations are added from an itinerary's Destinations tab. Names can't be edited or deleted here; ask your developer. This page doesn't edit the destination guide pages (/destinations/...).",
      },
    ],
  },

  // ───────────────────────────── Enquiries ─────────────────────────────
  {
    id: "enquiries-inbox",
    title: "The enquiries inbox",
    section: "Enquiries",
    summary: "How enquiries arrive, filters, search and email alerts.",
    pages: [R.enquiries],
    roles: ["ADMIN"],
    keywords: ["enquiry", "inbox", "lead", "request", "filter", "search", "email alert", "failed", "reference", "mh-"],
    tourId: "enquiries",
    blocks: [
      {
        t: "p",
        text: "Every trip request from the website lands here, with a reference such as MH-3F9A2C1B, and an email alert is sent to the company inbox. The website promises guests a reply **within 24 hours**.",
      },
      {
        t: "list",
        items: [
          "**Status filter:** New (the default view), In progress, Responded, Closed, All.",
          "**Search** by name, email or phone.",
          "Columns: Received, Guest, Trip, Origin, Status, Email alert, Actions. 20 per page.",
        ],
      },
      {
        t: "table",
        head: ["Email alert", "Meaning"],
        rows: [
          ["Sent", "Delivered to the mail server."],
          ["Sending", "Still being sent."],
          ["Failed", "Couldn't be sent. The enquiry itself is safe."],
          ["Not sent", "Email sending isn't configured on the server."],
        ],
      },
      { t: "p", text: "If any alerts failed, a red notice offers **Show only these**. Open each one and click **Resend email**, or just handle the enquiry directly." },
    ],
  },
  {
    id: "enquiries-working",
    title: "Working an enquiry",
    section: "Enquiries",
    summary: "Contact the guest, set the status, keep notes.",
    pages: [R.enquiries],
    roles: ["ADMIN"],
    keywords: ["reply", "whatsapp", "call", "status", "responded", "closed", "in progress", "notes", "staff notes", "resend", "pdf", "print", "delete enquiry"],
    tourId: "enquiries",
    blocks: [
      {
        t: "p",
        text: "Click 👁 (or the row on a phone) to open it: contact buttons (email, phone, WhatsApp), travel dates, party size, itinerary, form, location, where they came from, the message, the alert email status with **Resend email**, and the pages they viewed.",
      },
      { t: "p", text: "Change the **Status** or **Staff notes** (internal only), then click **Save changes**." },
      {
        t: "table",
        head: ["Status", "Use when"],
        rows: [
          ["New", "Nobody has picked it up yet."],
          ["In progress", "Someone is working on it."],
          ["Responded", "You've replied. The first time, the response time is recorded."],
          ["Closed", "Booked, declined or no longer active."],
        ],
      },
      {
        t: "p",
        text: "The ⋯ menu on each row has quick actions: View details, Mark as…, Reply by email (pre-filled subject), WhatsApp, Call, Copy email, Copy reference, Download PDF, Print, Delete….",
      },
    ],
  },
  {
    id: "enquiries-bulk",
    title: "Working with several enquiries at once",
    section: "Enquiries",
    summary: "Select rows to set status, export or delete together.",
    pages: [R.enquiries],
    roles: ["ADMIN"],
    keywords: ["bulk", "select", "several", "multiple", "checkbox", "set status", "export selected", "delete"],
    blocks: [
      { t: "p", text: "Tick the boxes on the left (or the header box for the whole page). A toolbar appears: **Set status**, **Export**, **Delete**, **Clear**." },
      { t: "warning", text: "**Delete** removes enquiries permanently (e.g. when a guest asks for their data to be erased). You're asked to confirm; it can't be undone." },
    ],
  },
  {
    id: "exporting",
    title: "Exporting and printing reports",
    section: "Enquiries",
    summary: "PDF or Excel from Enquiries, Analytics and Monitoring.",
    pages: [R.enquiries, R.analytics, R.monitoring],
    roles: ["ADMIN"],
    keywords: ["export", "pdf", "excel", "xlsx", "print", "download", "report", "columns"],
    blocks: [
      {
        t: "steps",
        items: [
          "Click **Export**.",
          "Choose the format: PDF document or Excel workbook (.xlsx).",
          "Under Include, tick the sections you want; for charts pick a style or Table only.",
          "For enquiry lists choose the Columns (more than six switches the PDF to landscape).",
          "Click **Download PDF** / **Download Excel**, or **Print** (PDF only).",
        ],
      },
      {
        t: "p",
        text: "Enquiry exports contain exactly what the inbox shows (filter + search) or only the ticked rows, up to 5,000. Analytics and Monitoring export the selected time range.",
      },
      { t: "warning", text: "Exports contain guests' personal details. Store and share them carefully, and delete files you no longer need." },
    ],
  },

  // ───────────────────────────── Analytics & monitoring ─────────────────────────────
  {
    id: "analytics",
    title: "Analytics",
    section: "Analytics & monitoring",
    summary: "Privacy-friendly visitor statistics and what each figure means.",
    pages: [R.analytics],
    roles: ["ADMIN"],
    keywords: ["analytics", "visitors", "pageviews", "sessions", "bounce", "conversion", "traffic", "referrer", "utm", "campaign", "country", "device", "funnel", "events", "right now", "realtime"],
    tourId: "analytics",
    blocks: [
      {
        t: "p",
        text: "No cookies are used. Staff visits to the dashboard are never counted, and visitors whose browser sends Do Not Track aren't tracked. Pick a time range (24 hours, 7, 30 or 90 days); each figure is compared with the previous period of the same length.",
      },
      {
        t: "table",
        head: ["Figure", "Meaning"],
        rows: [
          ["Unique visitors", "Different people (counted per day, for privacy)."],
          ["Pageviews", "Pages opened."],
          ["Sessions", "Visits (a visit ends after 30 minutes of inactivity)."],
          ["Bounce rate", "Visits that viewed only one page (lower is better)."],
          ["Avg. session", "Average visit length."],
          ["Pages / session", "Pages per visit."],
          ["Enquiries", "Enquiries received in the period."],
          ["Enquiry conversion", "Enquiries ÷ sessions."],
        ],
      },
      {
        t: "list",
        items: [
          "**Traffic:** visitors and pageviews per hour (24h) or per day; switch the chart type with the toggle.",
          "**Pages:** Top, Entry, Exit. **Sources:** Referrers, UTM source, Campaign (tag marketing links with ?utm_source=…&utm_campaign=…).",
          "**Geography**, **Devices**, **Browsers**, **Operating systems**.",
          "**Enquiry funnel:** opened an enquiry form → past step 1 → submitted. **Events:** WhatsApp, email and phone clicks and form steps.",
          "**Right now:** visitors active in the last 5 minutes; refreshes every 30 seconds.",
        ],
      },
    ],
  },
  {
    id: "monitoring",
    title: "Monitoring",
    section: "Analytics & monitoring",
    summary: "Uptime, incidents, speed and errors, and when to call the developer.",
    pages: [R.monitoring],
    roles: ["ADMIN"],
    keywords: ["monitoring", "uptime", "down", "outage", "degraded", "monitor silent", "incident", "response time", "web vitals", "lcp", "inp", "cls", "errors", "system", "memory"],
    tourId: "monitoring",
    blocks: [
      {
        t: "table",
        head: ["Status banner", "Meaning"],
        rows: [
          ["All systems operational", "Everything passed the last check."],
          ["Partially degraded", "A key page or the database check is failing."],
          ["Outage detected", "The website or the API (server) is failing."],
          ["No uptime checks recorded yet", "The automatic checker isn't switched on (a developer task)."],
          ["Monitor silent", "No check for over 15 minutes. Tell your developer."],
        ],
      },
      {
        t: "list",
        items: [
          "**Uptime cards** for Website, Key pages, Backend API and Database: up/down, response time, uptime % and a 90-day bar (green fine, amber some failures, red significant).",
          "**Response time** chart and **Incidents** (problems in the last 30 days).",
          "**API performance**, **Core Web Vitals** (LCP load, INP responsiveness, CLS layout jumps, FCP first content, TTFB server response), **Browser/Server errors** (useful to forward to your developer) and **System**.",
        ],
      },
      { t: "tip", text: "A brief Down followed by recovery can simply mean the server went to sleep and woke up. Repeated or long incidents should go to your developer." },
    ],
  },

  // ───────────────────────────── Users ─────────────────────────────
  {
    id: "users",
    title: "Managing staff accounts",
    section: "Users",
    summary: "Create accounts, change roles, reset passwords and 2FA, deactivate.",
    pages: [R.users],
    roles: ["ADMIN"],
    keywords: ["user", "staff", "account", "new user", "role", "password", "reset", "mfa", "2fa", "deactivate", "reactivate", "left the company", "onboard"],
    tourId: "users",
    blocks: [
      {
        t: "steps",
        items: [
          "Click **New user**, enter Email, a Temporary password (at least 8 characters) and a Role, then **Create account**.",
          "Send the dashboard address, email and temporary password through a private channel. They set up their authenticator on first sign-in.",
        ],
      },
      {
        t: "list",
        items: [
          "**Role:** change it in the user's Role dropdown. It saves **immediately, with no confirmation**, and takes full effect within about 15 minutes. You can't change your own role.",
          "**Reset password** (🔑): type a new one (8+ characters). The user is signed out everywhere.",
          "**Reset MFA** (shown for enrolled users, on a computer-width screen): they'll scan a new QR code next sign-in.",
          "**Deactivate account** blocks sign-in and ends their sessions (within about 15 minutes). **Reactivate account** reverses it. You can't deactivate yourself.",
        ],
      },
      { t: "tip", text: "Accounts can't be deleted; deactivate them instead, which keeps a record of who edited what." },
      { t: "warning", text: "Always keep **at least two active admin accounts**, so one admin can reset the other's password or 2FA." },
    ],
  },

  // ───────────────────────────── Good to know ─────────────────────────────
  {
    id: "timing",
    title: "How quickly changes appear on the website",
    section: "Good to know",
    summary: "Immediate, 5 minutes, or only after Publish changes.",
    pages: [R.itineraryEditor, R.accommodationEditor, R.destinations],
    keywords: ["website", "live", "delay", "cache", "minutes", "appear", "old version", "not showing"],
    blocks: [
      {
        t: "table",
        head: ["Action", "Appears on the public site"],
        rows: [
          ["Publish, Publish changes, Archive, Delete", "Almost immediately"],
          ["Availability periods", "Within about 5 minutes (no review step)"],
          ["Destination map pins and blurbs", "Within about 5 minutes"],
          ["Edits to Draft / In review / Archived items", "Never: these aren't public"],
          ["Edits to Published items", "Only after Publish changes"],
        ],
      },
    ],
  },
  {
    id: "cant-change",
    title: "What the dashboard can't change",
    section: "Good to know",
    summary: "Parts of the website that live in the code.",
    pages: [],
    keywords: ["can't change", "developer", "guide pages", "camps lodges", "footer", "menu", "phone number", "logo", "video", "reviews", "about"],
    blocks: [
      {
        t: "list",
        items: [
          "Destination guide pages, Camps & Lodges pages, Experiences, Journeys, About, Why book with us, How we plan, When to travel, Travel information, Macho Halisi Times, Privacy, Terms, Photo credits.",
          "The navigation menu and footer links (including the 4 featured itineraries in the footer).",
          "Company phone, WhatsApp, email, social links and licence numbers.",
          "The homepage video, logo and site-wide photos.",
          "Reviews and testimonials.",
        ],
      },
      { t: "p", text: "Ask your developer to change these." },
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting and FAQ",
    section: "Good to know",
    summary: "Save failed, old version showing, uploads, maps, admins only.",
    pages: [R.any],
    keywords: ["problem", "error", "save failed", "not working", "can't see publish", "upload", "map unavailable", "admins only", "old version", "help"],
    blocks: [
      {
        t: "table",
        head: ["Problem", "What to do"],
        rows: [
          [
            "\"Save failed — retry\"",
            "Click it. Common causes: empty title or name; price missing while Price on request is off; session expired (refresh the page); server waking up (wait 30–60 seconds). In the accommodation editor, hover it to see the reason.",
          ],
          ["Website still shows the old version", "Refresh it. On published items check Publish changes was clicked (the banner should be gone). Availability and pins take about 5 minutes."],
          ["I can't see the Publish button", "Only admins can publish. Set the status to Ready for review and tell an admin."],
          ["My photo won't upload", "JPEG, PNG, WebP or AVIF under 10 MB, one at a time. Resize very large photos."],
          ["No Pick on map button", "The map service isn't configured on this environment. Type coordinates (right-click a place in Google Maps to copy them)."],
          ["An email alert says Failed", "Open the enquiry and click Resend email. If it keeps failing, the server's email settings need checking."],
          ["The page shows \"Admins only\"", "That section is for administrator accounts."],
          ["Someone left the company", "Users → Deactivate account."],
        ],
      },
    ],
  },
  {
    id: "quick-reference",
    title: "Quick-reference cards",
    section: "Good to know",
    summary: "Publish a safari, update a live one, handle an enquiry, onboard staff.",
    pages: [R.overview],
    keywords: ["checklist", "how to", "quick", "steps", "cheat sheet", "workflow"],
    blocks: [
      {
        t: "p",
        text: "**Publish a new safari:** Itineraries → New itinerary → Create & open editor → Overview (summary, availability) → Days → Destinations → Inclusions & notes → Gallery (photos, alt text, hero) → Availability (optional) → Status: Ready for review → *Admin:* Publish → Confirm & publish.",
      },
      { t: "p", text: "**Update a live safari:** edit as normal (Draft saved (not yet live)) → Review & publish → *Admin:* Publish changes (or Discard changes)." },
      { t: "p", text: "**Handle a new enquiry:** Enquiries → New → open it → reply by email, WhatsApp or phone → Responded + Staff notes → Save changes → later Closed." },
      { t: "p", text: "**Onboard a staff member:** Users → New user → email, temporary password, role → Create account → share privately → they scan the QR code." },
    ],
  },
  {
    id: "using-help",
    title: "Using help, tours and tips",
    section: "Good to know",
    summary: "The ? button, guided tours, ⓘ tips and pulsing dots.",
    pages: [R.any],
    keywords: ["help", "tour", "guide", "tooltip", "tip", "info", "shortcut", "keyboard", "what's new", "dot", "reset"],
    blocks: [
      {
        t: "list",
        items: [
          "**Help (?)** at the top right, or press the **?** key: search topics, see help for the page you're on, start tours and see what's new.",
          "**Guided tours** spotlight each part of a page. Use **Next**/**Back** (or → / ←), **Esc** to stop. A tour can move between pages and editor tabs for you; it never saves, publishes or deletes anything.",
          "**ⓘ tips** next to fields and figures explain them in a sentence or two. Hover, tap or tab to them.",
          "**Pulsing dots** mark features you haven't seen yet. Click one to learn about it; **Got it** hides it.",
        ],
      },
      { t: "p", text: "Your tour and tip progress is remembered in this browser only. **Reset help progress** at the bottom of the Help Center starts it all over." },
    ],
  },
];

export const TOPIC_SECTIONS: Topic["section"][] = [
  "Getting started",
  "Itineraries",
  "Accommodations",
  "Destinations",
  "Enquiries",
  "Analytics & monitoring",
  "Users",
  "Good to know",
];

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
