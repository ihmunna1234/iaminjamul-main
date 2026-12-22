/**
 * similarity.ts — String similarity helpers (pure functions, no I/O)
 *
 * Used to detect near-duplicate blog topics so the digest never
 * repeats a story it already covered — including paraphrases of the
 * same topic ("How AI is Transforming SEO Strategy in 2026" vs
 * "AI SEO strategies for 2026"), which plain edit distance misses.
 */

/** Normalise for comparison: lowercase, collapse whitespace, trim. */
function normalise(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Simple string similarity check (0 = different, 1 = identical).
 */
export function levenshteinSimilarity(a: string, b: string): number {
  const na = normalise(a);
  const nb = normalise(b);
  if (na === nb) return 1;
  if (na === "" || nb === "") return 0;
  const shorter = na.length < nb.length ? na : nb;
  const longer = na.length < nb.length ? nb : na;
  const editDistance = levenshtein(shorter, longer);
  return 1 - editDistance / longer.length;
}

export function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0
    )
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with",
  "how", "what", "why", "when", "is", "are", "was", "were", "be", "by",
  "at", "from", "as", "it", "its", "this", "that", "your", "you", "we",
  "our", "can", "will", "now", "new", "top", "best", "guide",
]);

/** Significant-word tokens with light stemming (strategies -> strategy). */
export function titleTokens(title: string): Set<string> {
  const tokens = new Set<string>();
  for (const raw of normalise(title).split(/[^a-z0-9]+/)) {
    if (raw.length < 2 || STOPWORDS.has(raw)) continue;
    let token = raw;
    if (token.length > 4 && token.endsWith("ies")) {
      token = token.slice(0, -3) + "y";
    } else if (token.length > 5 && token.endsWith("ing")) {
      token = token.slice(0, -3);
    } else if (token.length > 4 && token.endsWith("ed")) {
      token = token.slice(0, -2);
    } else if (token.length > 3 && token.endsWith("es")) {
      token = token.slice(0, -2);
    } else if (token.length > 3 && token.endsWith("s")) {
      token = token.slice(0, -1);
    }
    if (token.length >= 2 && !STOPWORDS.has(token)) tokens.add(token);
  }
  return tokens;
}

/**
 * Topic similarity (0..1): the stronger of edit-distance similarity
 * and significant-word overlap (Jaccard). Word overlap catches the
 * same topic reworded, which is how duplicate posts slipped through.
 */
export function topicSimilarity(a: string, b: string): number {
  const ta = titleTokens(a);
  const tb = titleTokens(b);
  let jaccard = 0;
  if (ta.size > 0 && tb.size > 0) {
    let shared = 0;
    for (const token of ta) if (tb.has(token)) shared++;
    jaccard = shared / (ta.size + tb.size - shared);
  }
  return Math.max(levenshteinSimilarity(a, b), jaccard);
}

/** True when two titles cover the same topic, even if reworded. */
export function isNearDuplicateTitle(a: string, b: string): boolean {
  return topicSimilarity(a, b) > 0.5;
}
