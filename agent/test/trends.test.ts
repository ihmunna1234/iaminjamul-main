import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fetchTrendingTopics } from "../src/trends.js";

describe("fetchTrendingTopics", () => {
  const origKey = process.env.NEWS_API_KEY;
  const origFetch = globalThis.fetch;

  beforeEach(() => {
    delete process.env.NEWS_API_KEY;
  });

  afterEach(() => {
    if (origKey === undefined) delete process.env.NEWS_API_KEY;
    else process.env.NEWS_API_KEY = origKey;
    globalThis.fetch = origFetch;
  });

  it("returns evergreen fallback topics when NEWS_API_KEY is not set", async () => {
    const topics = await fetchTrendingTopics(3);
    assert.equal(topics.length, 3);
    for (const t of topics) {
      assert.ok(t.title.length > 0);
      assert.ok(t.description.length > 0);
      assert.equal(t.source, "Evergreen");
      assert.ok(t.category.length > 0);
    }
  });

  it("fallback topics never mention Gemini", async () => {
    const topics = await fetchTrendingTopics(6);
    const text = JSON.stringify(topics).toLowerCase();
    assert.ok(!text.includes("gemini"), "fallback text must not mention Gemini");
  });

  it("respects the requested count", async () => {
    const topics = await fetchTrendingTopics(2);
    assert.equal(topics.length, 2);
  });

  it("filters NewsAPI articles to niche-relevant ones", async () => {
    process.env.NEWS_API_KEY = "test-key";
    const calls: string[] = [];
    globalThis.fetch = (async (url: unknown) => {
      calls.push(String(url));
      return {
        ok: true,
        json: async () => ({
          articles: [
            {
              title: "New AI model beats benchmarks",
              description: "Artificial intelligence researchers release a faster model",
              source: { name: "TechNews" },
            },
            {
              title: "Local football team wins cup",
              description: "A great match under the lights, decided by penalties",
              source: { name: "SportsDaily" },
            },
            {
              title: "SEO in 2026: what changed",
              description: "Search engine optimisation trends for marketers",
              source: { name: "MarketingWeekly" },
            },
          ],
        }),
      } as unknown as Response;
    }) as typeof fetch;

    const topics = await fetchTrendingTopics(3);
    const titles = topics.map((t) => t.title);
    assert.ok(titles.includes("New AI model beats benchmarks"));
    assert.ok(titles.includes("SEO in 2026: what changed"));
    assert.ok(!titles.includes("Local football team wins cup"));
    assert.equal(calls.length, 3, "fetches technology, business and general");
  });

  it("falls back to evergreen topics when NewsAPI fails", async () => {
    process.env.NEWS_API_KEY = "test-key";
    globalThis.fetch = (async () => {
      throw new Error("network down");
    }) as typeof fetch;
    const topics = await fetchTrendingTopics(2);
    assert.equal(topics.length, 2);
    assert.equal(topics[0].source, "Evergreen");
  });
});
