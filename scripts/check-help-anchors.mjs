#!/usr/bin/env node
/**
 * Guards the in-dashboard help system against drift (npm run check:help).
 *
 * TypeScript already guarantees that tours only name declared anchors
 * (TourTarget) and that ⓘ tips only name declared tips (TipId). This
 * script checks the other direction, which the compiler can't see:
 *
 *   1. every anchor key declared in lib/dashboard/help/targets.ts is
 *      actually placed on an element somewhere in the dashboard source;
 *   2. every data-tour="…" written literally in the source is a declared key;
 *   3. every tip in tips.ts is used by at least one component (warning);
 *   4. every topicId / tourId cross-reference between tips, tours and
 *      topics points at something that exists.
 *
 * Exits non-zero on any error. No dependencies.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "..", "..");
const HELP_DIR = join(root, "lib", "dashboard", "help");
const SCAN_DIRS = [join(root, "app", "dashboard"), join(root, "components", "dashboard"), join(root, "lib", "dashboard")];

const read = (p) => readFileSync(p, "utf8");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs)$/.test(name)) out.push(p);
  }
  return out;
}

const errors = [];
const warnings = [];

// ── Declared anchors ────────────────────────────────────────────────────
const targetsSrc = read(join(HELP_DIR, "targets.ts"));
const block = targetsSrc.match(/TOUR_TARGETS\s*=\s*\[([\s\S]*?)\]\s*as const/);
if (!block) {
  console.error("Could not find TOUR_TARGETS in lib/dashboard/help/targets.ts");
  process.exit(1);
}
const declared = [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const declaredSet = new Set(declared);

// Placement sites = every dashboard source file except the help content itself.
const sources = SCAN_DIRS.flatMap((d) => walk(d)).filter((p) => !p.startsWith(HELP_DIR));
const sourceText = sources.map((p) => ({ p, s: read(p) }));

// 1. Each declared key must appear as a string literal at a placement site.
for (const key of declared) {
  const literal = new RegExp(`["'\`]${key.replace(/[-]/g, "\\-")}["'\`]`);
  if (!sourceText.some(({ s }) => literal.test(s))) {
    errors.push(`Anchor "${key}" is declared in targets.ts but never placed on an element.`);
  }
}

// 2. Literal data-tour / tourId / addTourId values must be declared.
for (const { p, s } of sourceText) {
  for (const m of s.matchAll(/(?:data-tour|tourId|addTourId)=\{?["']([^"']+)["']/g)) {
    if (!declaredSet.has(m[1])) errors.push(`${relative(root, p)}: unknown anchor "${m[1]}" (add it to targets.ts).`);
  }
}

// ── Tips ─────────────────────────────────────────────────────────────────
const tipsSrc = read(join(HELP_DIR, "tips.ts"));
const tipIds = [...tipsSrc.matchAll(/^\s{2}"([a-z0-9-]+)":\s*\{/gm)].map((m) => m[1]);
const allSrc = sourceText.map(({ s }) => s).join("\n");
for (const id of tipIds) {
  const used = new RegExp(`(?:tip|id)=["']${id}["']|tip:\\s*["']${id}["']`).test(allSrc);
  if (!used) warnings.push(`Tip "${id}" is defined in tips.ts but not used by any component.`);
}

// ── Cross-references ─────────────────────────────────────────────────────
const topicsSrc = read(join(HELP_DIR, "topics.ts"));
const toursSrc = read(join(HELP_DIR, "tours.ts"));
const topicIds = new Set([...topicsSrc.matchAll(/^\s{4}id:\s*"([^"]+)"/gm)].map((m) => m[1]));
const tourIds = new Set([...toursSrc.matchAll(/^\s{4}id:\s*"([^"]+)"/gm)].map((m) => m[1]));
tourIds.add("discover");

for (const [file, src] of [
  ["tips.ts", tipsSrc],
  ["tours.ts", toursSrc],
]) {
  for (const m of src.matchAll(/topicId:\s*"([^"]+)"/g)) {
    if (!topicIds.has(m[1])) errors.push(`${file}: topicId "${m[1]}" doesn't match any topic in topics.ts.`);
  }
}
for (const m of topicsSrc.matchAll(/tourId:\s*"([^"]+)"/g)) {
  if (!tourIds.has(m[1])) errors.push(`topics.ts: tourId "${m[1]}" doesn't match any tour in tours.ts.`);
}

// ── Report ───────────────────────────────────────────────────────────────
for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);
console.log(
  `\nHelp check: ${declared.length} anchors, ${tipIds.length} tips, ${topicIds.size} topics, ${tourIds.size} tours — ${errors.length} error(s), ${warnings.length} warning(s).`
);
process.exit(errors.length ? 1 : 0);
