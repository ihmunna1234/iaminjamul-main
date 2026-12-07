import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fetchTrendingTopics } from "../src/trends.js";
import { writeDailyDigest } from "../src/writer.js";
import { filterAlreadyCovered, buildDigestTitle } from "../src/digest.js";
import type { TrendingTopic } from "../src/trends.js";

/**
 * Full dry-run path with mocked network (no real OpenAI / NewsAPI calls):
 * fetch topics -> drop already-covered stories -> write ONE digest ->
 * preview it, save nothing.
 */

const POOL: TrendingTopic[] = [
  { title: "AI agents write production code", description: "Agents ship features", source: "TechNews", category: "Technology" },
  { title: "Google updates search ranking", description: "Core update rolls out", source: "SearchDaily", category: "SEO" },
  { title: "React 20 ships", description: "New compiler features", source: "DevWeekly", category: "Web Development" },
  { title: "Freelance rates rise in 2026", description: "Demand grows", source: "WorkLife", category: "Freelancing" },
  { title: "Startup funding rebounds", description: "VC money returns", source: "BizWire", category: "Business" },
  { title: "New JavaScript runtime released", description: "Faster cold starts", source: "DevWeekly", category: "Web Development" },
];

function digestJsonFor(topics: TrendingTopic[]) {
  const content: Array<Record<string, unknown>> = [
    { type: "paragraph", text: "Intro: today in tech and AI." },
  ];
  for (const t of topics) {
    content.push({ type: "heading", text: t.title });
    content.push({ type: "paragraph", text: `Summary of ${t.title}.` });
    content.push({ type: "paragraph", text: `Why it matters: ${t.title}.` });
  }
  content.push({ type: "list", items: ["Takeaway one", "Takeaway two"] });
  content.push({ type: "quote", text: "Stay curious." });
  content.push({ type: "paragraph", text: "Conclusion." });
  return {
    title: "unused",
    excerpt: "Digest excerpt.",
    tags: ["AI", "Technology", "Daily Digest"],
    content,
  };
}

describe("dry-run flow (mocked network, no saves)", () => {
  const origFetch = globalThis.fetch;
  const origNewsKey = process.env.NEWS_API_KEY;
  const origOpenAIKey = process.env.OPENAI_API_KEY;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = "test-key";
    delete process.env.NEWS_API_KEY; // force evergreen fallbacks for topics
  });

  afterEach(() => {
    globalThis.fetch = origFetch;
    if (origNewsKey === undefined) delete process.env.NEWS_API_KEY;
    else process.env.NEWS_API_KEY = origNewsKey;
    if (origOpenAIKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = origOpenAIKey;
  });

  it("produces exactly one digest with fresh stories only", async () => {
    // Morning run already covered one story
    const coveredToday = ["AI agents write production code now"];

    // Step 1: topics (fallbacks here; in production these come from NewsAPI)
    const topics = await fetchTrendingTopics(30);
    assert.ok(topics.length > 0);

    // Step 2: mix in the fresh pool and drop covered stories
    const pool = [...topics, ...POOL];
    const fresh = filterAlreadyCovered(pool, coveredToday);
    assert.ok(
      !fresh.some((t) => t.title === "AI agents write production code"),
      "covered story must not appear again"
    );

    // Step 3: take the top 5 stories for this digest
    const digestTopics = fresh.slice(0, 5);
    assert.equal(digestTopics.length, 5);

    // Step 4: write the digest (mocked OpenAI) — dry run, nothing saved
    let saveCalls = 0;
    globalThis.fetch = (async (url: unknown) => {
      const u = String(url);
      if (u.includes("supabase")) {
        saveCalls++;
        throw new Error("dry run must never touch Supabase");
      }
      if (u.includes("/chat/completions")) {
        return {
          ok: true,
          json: async () => ({
            choices: [{ message: { content: JSON.stringify(digestJsonFor(digestTopics)) } }],
          }),
        } as unknown as Response;
      }
      return { ok: false, status: 500, text: async () => "no image" } as unknown as Response;
    }) as typeof fetch;

    const date = new Date("2026-12-07T14:00:00Z");
    const digest = await writeDailyDigest(digestTopics, date);

    assert.equal(digest.title, buildDigestTitle(date, "Afternoon"));
    assert.equal(saveCalls, 0, "dry run saved nothing");
    const headings = digest.content
      .filter((s) => s.type === "heading")
      .map((s) => s.text);
    assert.deepEqual(headings, digestTopics.map((t) => t.title));
    assert.ok(!headings.includes("AI agents write production code"));
  });
});
