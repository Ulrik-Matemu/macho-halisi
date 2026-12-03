import { getExpressApiUrl } from "@/lib/auth/constants";
import type { AvailabilityPeriod, ItineraryDay } from "@/lib/itineraries/types";
import type {
  PublicItineraryDetail,
  PublicPaginatedItineraries,
  PublicAccommodationDetail,
  PublicPaginatedAccommodations,
} from "./types";

// Tag used to invalidate every public itinerary fetch at once — see
// revalidateTag(ITINERARIES_TAG) in the dashboard's publish/archive/delete
// route handlers, which is what makes a publish show up on the public site
// without waiting out the full revalidate window below.
export const ITINERARIES_TAG = "itineraries";

// Same mechanism as ITINERARIES_TAG, for the accommodations catalog.
export const ACCOMMODATIONS_TAG = "accommodations";

// The public list endpoints reject `limit` > 50 with HTTP 400 (see
// public.schemas.ts in the backend). Several callers ask for 100; clamp here
// so one place enforces the contract. Before outages became exceptions, that
// 400 was swallowed and those callers silently received an empty list.
const MAX_PUBLIC_LIMIT = 50;

/**
 * Thrown when the backend can't give a trustworthy answer (unreachable,
 * timed out, or a non-404 error status).
 *
 * This is deliberately an exception, not an "empty" result. Public pages are
 * ISR-cached: a page that renders successfully with `[]` (or a 404 for a
 * valid slug) is stored as the new good copy and served for the whole
 * revalidate window, so a short outage would overwrite good content with an
 * empty page. When a revalidation render throws, Next.js keeps serving the
 * last successful copy and retries on the next request instead.
 */
export class PublicApiUnavailableError extends Error {
  constructor(path: string, reason: string) {
    super(`Public API unavailable: ${path} (${reason})`);
    this.name = "PublicApiUnavailableError";
  }
}

/**
 * Returns the parsed body, or `null` only for a genuine HTTP 404 ("this slug
 * does not exist"). Every other failure throws PublicApiUnavailableError.
 */
async function publicFetch<T>(path: string, tag: string = ITINERARIES_TAG): Promise<T | null> {
  const url = `${getExpressApiUrl()}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      next: { revalidate: 300, tags: [tag] },
      // Bound the wait so a hung backend fails fast instead of stalling the
      // render for as long as the connection stays open.
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.name : "network error";
    console.error(`Public API request errored: ${path}`, err);
    throw new PublicApiUnavailableError(path, reason);
  }

  if (res.status === 404) return null;

  if (!res.ok) {
    console.error(`Public API request failed: ${path} -> HTTP ${res.status}`);
    throw new PublicApiUnavailableError(path, `HTTP ${res.status}`);
  }

  try {
    return (await res.json()) as T;
  } catch {
    throw new PublicApiUnavailableError(path, "invalid JSON");
  }
}

export async function getPublishedItineraries(
  params: { page?: number; limit?: number } = {}
): Promise<PublicPaginatedItineraries> {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(Math.min(params.limit, MAX_PUBLIC_LIMIT)));
  const qs = search.toString();

  const data = await publicFetch<PublicPaginatedItineraries>(
    `/public/itineraries${qs ? `?${qs}` : ""}`
  );

  // A list endpoint never 404s; null here would mean an unexpected response.
  if (!data) throw new PublicApiUnavailableError("/public/itineraries", "empty response");
  return data;
}

export async function getItineraryBySlug(slug: string): Promise<PublicItineraryDetail | null> {
  const data = await publicFetch<{ status: "ok"; itinerary: PublicItineraryDetail }>(
    `/public/itineraries/${encodeURIComponent(slug)}`
  );
  return data?.itinerary ?? null;
}

export async function getPublishedAccommodations(
  params: { page?: number; limit?: number } = {}
): Promise<PublicPaginatedAccommodations> {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(Math.min(params.limit, MAX_PUBLIC_LIMIT)));
  const qs = search.toString();

  const data = await publicFetch<PublicPaginatedAccommodations>(
    `/public/accommodations${qs ? `?${qs}` : ""}`,
    ACCOMMODATIONS_TAG
  );

  if (!data) throw new PublicApiUnavailableError("/public/accommodations", "empty response");
  return data;
}

export async function getAccommodationBySlug(slug: string): Promise<PublicAccommodationDetail | null> {
  const data = await publicFetch<{ status: "ok"; accommodation: PublicAccommodationDetail }>(
    `/public/accommodations/${encodeURIComponent(slug)}`,
    ACCOMMODATIONS_TAG
  );
  return data?.accommodation ?? null;
}

/**
 * Formats a per-night price for display. Prisma serializes Decimal as a
 * string over JSON, so this normalizes either representation. Returns null
 * when there is no price to show (priceOnRequest, or unset).
 */
export function formatPricePerNight(value: number | string | null): string | null {
  if (value === null || value === undefined) return null;
  const numeric = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(numeric)) return null;
  return numeric.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/**
 * Prisma serializes `Decimal` fields (startingPrice) as a string over JSON,
 * so this normalizes either representation into a formatted display value.
 * Returns null when there is no price to show (priceOnRequest, or unset).
 */
export function formatStartingPrice(value: number | string | null): string | null {
  if (value === null || value === undefined) return null;
  const numeric = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(numeric)) return null;
  return numeric.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/**
 * Picks the single period worth surfacing on a compact card: whichever one
 * covers `referenceDate`, or failing that the soonest upcoming one, or null
 * if every period is in the past. Periods arrive pre-sorted by startDate
 * from the backend (see availabilityPeriodsSelect in public.serializers.ts),
 * so this is a straightforward linear scan, not a sort.
 */
export function getCurrentOrUpcomingPeriod(
  periods: AvailabilityPeriod[] = [],
  referenceDate: Date = new Date()
): AvailabilityPeriod | null {
  const now = referenceDate.getTime();
  let upcoming: AvailabilityPeriod | null = null;

  for (const period of periods) {
    const start = new Date(period.startDate).getTime();
    const end = new Date(period.endDate).getTime();

    if (start <= now && now <= end) {
      return period;
    }
    if (start > now && !upcoming) {
      upcoming = period;
    }
  }

  return upcoming;
}

const AVAILABILITY_PERIOD_STATUS_LABEL: Record<AvailabilityPeriod["status"], string> = {
  AVAILABLE: "Available",
  LIMITED: "Limited",
  FULLY_BOOKED: "Fully Booked",
};

/**
 * Compact card label, e.g. "Available Jun 1 – Oct 31" — no year, unlike the
 * detail page's own full period list, which keeps its year-inclusive
 * format since it isn't fighting for space in a card.
 */
export function formatAvailabilityPeriodLabel(period: AvailabilityPeriod): string {
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${AVAILABILITY_PERIOD_STATUS_LABEL[period.status]} ${formatDate(period.startDate)} – ${formatDate(period.endDate)}`;
}

/**
 * Hero stat, e.g. "Jun – Oct" — the month span covered by AVAILABLE
 * periods (earliest start through latest end). Returns null when there
 * are no AVAILABLE periods to summarize, so the hero stat is skipped
 * entirely rather than showing a misleading range built from LIMITED/
 * FULLY_BOOKED windows.
 */
export function formatBestMonths(periods: AvailabilityPeriod[] = []): string | null {
  const available = periods.filter((p) => p.status === "AVAILABLE");
  if (available.length === 0) return null;

  let earliest = available[0]!;
  let latest = available[0]!;
  for (const period of available) {
    if (new Date(period.startDate) < new Date(earliest.startDate)) earliest = period;
    if (new Date(period.endDate) > new Date(latest.endDate)) latest = period;
  }

  const monthOf = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short" });
  const startMonth = monthOf(earliest.startDate);
  const endMonth = monthOf(latest.endDate);
  return startMonth === endMonth ? startMonth : `${startMonth} – ${endMonth}`;
}

export interface AccommodationStay {
  name: string;
  nights: number;
}

/**
 * Derives an accommodation list from day.accommodation — there is no
 * dedicated accommodation model, so this collapses consecutive days that
 * share the same accommodation string into one { name, nights } entry.
 * Days with no accommodation set are skipped, not treated as a gap that
 * breaks a run (an itinerary can have a free/transit day between two
 * nights at the same camp without splitting the count).
 */
export function groupAccommodationNights(days: ItineraryDay[]): AccommodationStay[] {
  const stays: AccommodationStay[] = [];

  for (const day of days) {
    const name = day.accommodation?.trim();
    if (!name) continue;

    const last = stays[stays.length - 1];
    if (last && last.name === name) {
      last.nights += 1;
    } else {
      stays.push({ name, nights: 1 });
    }
  }

  return stays;
}

export interface ItineraryMapPin {
  dayNumber: number;
  lat: number;
  lng: number;
  label: string;
  blurb: string | null;
  isHighlight: boolean;
}

/**
 * Builds the ordered pin list the journey map (overview + scroll-synced)
 * draws its route from. A day's own coordinates win when set (the exact
 * camp/stop); otherwise it falls back to the itinerary's first linked
 * destination's coordinates (a national-park-sized centroid) — there is no
 * per-day destination link in the data model, so this is the best
 * available fallback until a day gets its own pin. Days with neither are
 * skipped rather than plotted at (0, 0) — this is the single place that
 * "which pin wins" logic lives, so both map components stay in sync.
 */
export function getItineraryMapPins(itinerary: PublicItineraryDetail): ItineraryMapPin[] {
  const pins: ItineraryMapPin[] = [];
  const fallbackDestination = itinerary.destinations[0]?.destination;

  for (const day of itinerary.days) {
    let lat = day.latitude ?? null;
    let lng = day.longitude ?? null;
    let blurb: string | null = null;

    if ((lat === null || lng === null) && fallbackDestination) {
      lat = fallbackDestination.latitude ?? null;
      lng = fallbackDestination.longitude ?? null;
      blurb = fallbackDestination.blurb ?? null;
    }

    if (lat === null || lng === null) continue;

    pins.push({
      dayNumber: day.dayNumber,
      lat,
      lng,
      label: day.title || `Day ${day.dayNumber}`,
      blurb,
      isHighlight: Boolean(day.highlight),
    });
  }

  return pins;
}
