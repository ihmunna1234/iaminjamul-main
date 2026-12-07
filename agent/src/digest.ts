/**
 * digest.ts — Daily digest helpers (pure functions, no I/O)
 *
 * The blog agent publishes ONE digest per run, three runs a day
 * (Morning / Afternoon / Evening UTC). Each digest covers the fresh
 * tech + AI stories of its slot, never repeating stories from
 * earlier runs that day.
 */

import { levenshteinSimilarity } from "./similarity.js";
import type { TrendingTopic } from "./trends.js";

export type DigestSlot = "Morning" | "Afternoon" | "Evening";

/** UTC hour -> run slot. Morning < 12:00, Afternoon < 18:00, else Evening. */
export function digestSlotFor(date: Date): DigestSlot {
  const hour = date.getUTCHours();
  if (hour < 12) return "Morning";
  if (hour < 18) return "Afternoon";
  return "Evening";
}

function formatDigestDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** e.g. "Tech & AI Daily Digest — Morning, 7 December 2026" */
export function buildDigestTitle(date: Date, slot: DigestSlot): string {
  return `Tech & AI Daily Digest — ${slot}, ${formatDigestDate(date)}`;
}

/** True when this slot's digest for this date already exists. */
export function hasDigestForSlot(
  titles: string[],
  date: Date,
  slot: DigestSlot
): boolean {
  return titles.includes(buildDigestTitle(date, slot));
}

/**
 * Drop topics that are near-duplicates of stories already covered
 * (similarity > 0.6 against any covered title).
 */
export function filterAlreadyCovered(
  topics: TrendingTopic[],
  coveredTitles: string[]
): TrendingTopic[] {
  if (coveredTitles.length === 0) return topics;
  return topics.filter(
    (topic) =>
      !coveredTitles.some(
        (covered) => levenshteinSimilarity(covered, topic.title) > 0.6
      )
  );
}
