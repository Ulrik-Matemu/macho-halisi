import { existsSync, readFileSync, statSync } from "node:fs";
import { Reader, type CityResponse } from "maxmind";

// Visitor geography and client IP, without any hosting-platform SDK.
//
// Country/region/city come from, in order:
//   1. Cloudflare       cf-ipcountry            (only when the site is proxied)
//   2. Vercel           x-vercel-ip-*           (the standby deployment)
//   3. Local GeoLite2   GEOIP_DB_PATH (.mmdb)   (the self-hosted server)
// A header only counts if the reverse proxy let it through: Caddy must strip
// client-supplied cf-* and x-vercel-* headers on any site that is NOT behind
// that provider (see deploy/Caddyfile.example), otherwise a visitor could
// spoof their own country. Missing data is `null`, never a guess.

export interface Geo {
  country: string | null;
  region: string | null;
  city: string | null;
}

const NO_GEO: Geo = { country: null, region: null, city: null };

/** Client IP: Cloudflare's header if present, else the first X-Forwarded-For hop (set by Caddy). */
export function getClientIp(headers: Headers): string | null {
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const xff = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (xff) return xff;
  return headers.get("x-real-ip")?.trim() || null;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function fromHeaders(headers: Headers): Geo | null {
  const cfCountry = headers.get("cf-ipcountry")?.trim();
  // "XX" = unknown, "T1" = Tor in Cloudflare's scheme.
  if (cfCountry && cfCountry !== "XX" && cfCountry !== "T1") {
    return { country: cfCountry.toUpperCase(), region: null, city: null };
  }

  const vercelCountry = headers.get("x-vercel-ip-country")?.trim();
  if (vercelCountry) {
    const city = headers.get("x-vercel-ip-city");
    return {
      country: vercelCountry.toUpperCase(),
      region: headers.get("x-vercel-ip-country-region") || null,
      city: city ? safeDecode(city) : null,
    };
  }

  return null;
}

// ── Local GeoLite2 lookup ────────────────────────────────────────────────
// The database is replaced weekly by a timer on the server. It is read into
// memory once and re-read (at most hourly) when the file's mtime changes, so
// a refresh never needs a restart. Any failure degrades to "no geo".
let reader: Reader<CityResponse> | null = null;
let readerMtimeMs = 0;
let lastCheck = 0;

function getReader(): Reader<CityResponse> | null {
  const path = process.env.GEOIP_DB_PATH;
  if (!path) return null;

  const now = Date.now();
  if (reader && now - lastCheck < 3_600_000) return reader;
  lastCheck = now;

  try {
    if (!existsSync(path)) return reader;
    const { mtimeMs } = statSync(path);
    if (!reader || mtimeMs !== readerMtimeMs) {
      reader = new Reader<CityResponse>(readFileSync(path));
      readerMtimeMs = mtimeMs;
    }
  } catch (err) {
    console.error("GeoIP database could not be loaded; continuing without geo", err);
  }
  return reader;
}

function fromDatabase(ip: string | null): Geo | null {
  if (!ip) return null;
  const db = getReader();
  if (!db) return null;
  try {
    const hit = db.get(ip);
    if (!hit) return null;
    return {
      country: hit.country?.iso_code?.toUpperCase() ?? null,
      region: hit.subdivisions?.[0]?.iso_code ?? null,
      city: hit.city?.names?.en ?? null,
    };
  } catch {
    // Invalid IP string, IPv6 not in the database, etc.
    return null;
  }
}

export function getGeo(headers: Headers, ip: string | null): Geo {
  return fromHeaders(headers) ?? fromDatabase(ip) ?? NO_GEO;
}
