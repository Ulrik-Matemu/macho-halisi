import type { UserRole } from "@/lib/auth/types";
import { TOPICS } from "./topics";
import { TOURS } from "./tours";
import { roleAllowed, type Block, type Topic, type Tour } from "./types";

export type SearchResult = { kind: "topic"; topic: Topic; score: number } | { kind: "tour"; tour: Tour; score: number };

function blockText(b: Block): string {
  switch (b.t) {
    case "p":
    case "note":
    case "tip":
    case "warning":
      return b.text;
    case "steps":
    case "list":
      return b.items.join(" ");
    case "table":
      return [...b.head, ...b.rows.flat()].join(" ");
  }
}

function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/\*\*/g, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

const topicIndex = TOPICS.map((topic) => ({
  topic,
  title: normalise(topic.title),
  keywords: normalise(topic.keywords.join(" ")),
  summary: normalise(topic.summary),
  body: normalise(topic.blocks.map(blockText).join(" ")),
}));

const tourIndex = TOURS.map((tour) => ({
  tour,
  title: normalise(tour.title),
  summary: normalise(tour.summary),
  body: normalise(tour.steps.map((s) => `${s.title} ${s.body}`).join(" ")),
}));

/**
 * Small dependency-free scorer: every word of the query must appear
 * somewhere; matches in the title count most, then keywords, summary, body.
 */
export function searchHelp(query: string, role: UserRole): SearchResult[] {
  const words = normalise(query).split(/\s+/).filter((w) => w.length > 1);
  if (words.length === 0) return [];

  const results: SearchResult[] = [];

  for (const e of topicIndex) {
    if (!roleAllowed(e.topic.roles, role)) continue;
    let score = 0;
    let all = true;
    for (const w of words) {
      const s = (e.title.includes(w) ? 10 : 0) + (e.keywords.includes(w) ? 6 : 0) + (e.summary.includes(w) ? 3 : 0) + (e.body.includes(w) ? 1 : 0);
      if (s === 0) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) results.push({ kind: "topic", topic: e.topic, score });
  }

  for (const e of tourIndex) {
    if (!roleAllowed(e.tour.roles, role)) continue;
    let score = 0;
    let all = true;
    for (const w of words) {
      const s = (e.title.includes(w) ? 8 : 0) + (e.summary.includes(w) ? 3 : 0) + (e.body.includes(w) ? 1 : 0);
      if (s === 0) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) results.push({ kind: "tour", tour: e.tour, score: score - 1 });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 12);
}
