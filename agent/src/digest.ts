/**
 * digest.ts — Daily digest helpers (pure functions, no I/O)
 *
 * The blog agent publishes ONE digest per run. Each digest covers
 * fresh tech + AI stories, never repeating a topic covered by any
 * recent post (checked over a 90-day window in blog-agent.ts) and
 * never repeating a topic within the same digest.
 */

import { isNearDuplicateTitle } from "./similarity.js";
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
 * (same topic, even reworded) AND near-duplicates of each other
 * within this batch — the same story arriving from several NewsAPI
 * categories/sources must only be covered once.
 */
export function filterAlreadyCovered(
  topics: TrendingTopic[],
  coveredTitles: string[]
): TrendingTopic[] {
  const kept: TrendingTopic[] = [];
  for (const topic of topics) {
    const covered = coveredTitles.some((title) =>
      isNearDuplicateTitle(title, topic.title)
    );
    if (covered) continue;
    const duplicateInBatch = kept.some((other) =>
      isNearDuplicateTitle(other.title, topic.title)
    );
    if (duplicateInBatch) continue;
    kept.push(topic);
  }
  return kept;
}
