import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  levenshteinSimilarity,
  isNearDuplicateTitle,
  topicSimilarity,
} from "../src/similarity.js";

describe("levenshteinSimilarity", () => {
  it("returns 1 for identical strings", () => {
    assert.equal(levenshteinSimilarity("hello world", "hello world"), 1);
  });

  it("returns 0 for completely different strings of equal length", () => {
    assert.equal(levenshteinSimilarity("abc", "xyz"), 0);
  });

  it("scores near-duplicates above 0.6", () => {
    const sim = levenshteinSimilarity(
      "AI agents write production code",
      "AI agents write production code now"
    );
    assert.ok(sim > 0.6, `expected >0.6, got ${sim}`);
  });

  it("scores unrelated headlines below 0.6", () => {
    const sim = levenshteinSimilarity(
      "AI agents write production code",
      "Freelance rates rise in 2026"
    );
    assert.ok(sim < 0.6, `expected <0.6, got ${sim}`);
  });

  it("is case- and whitespace-insensitive", () => {
    assert.equal(
      levenshteinSimilarity("  AI Agents Write Code ", "ai agents write code"),
      1
    );
  });

  it("handles empty strings without NaN", () => {
    assert.equal(levenshteinSimilarity("", ""), 1);
    assert.equal(levenshteinSimilarity("", "something"), 0);
    assert.equal(levenshteinSimilarity("something", ""), 0);
  });
});

describe("isNearDuplicateTitle", () => {
  it("catches the same topic reworded (the duplicate-cluster bug)", () => {
    assert.equal(
      isNearDuplicateTitle(
        "How AI is Transforming SEO Strategy in 2026",
        "AI SEO strategies for 2026"
      ),
      true
    );
    assert.equal(
      isNearDuplicateTitle(
        "The Future of Freelancing: Opportunities in the Digital Economy",
        "Freelancing opportunities in the digital economy"
      ),
      true
    );
  });

  it("keeps genuinely different topics apart", () => {
    assert.equal(
      isNearDuplicateTitle("React 20 ships", "Freelance rates rise in 2026"),
      false
    );
    assert.ok(
      topicSimilarity("Google updates search ranking", "Startup funding rebounds") <= 0.5
    );
  });
});
