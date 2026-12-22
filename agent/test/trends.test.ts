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

  it("returns NO topics when NEWS_API_KEY is not set (no evergreen repeats)", async () => {
    const topics = await fetchTrendingTopics(3);
    assert.deepEqual(topics, []);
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

  it("deduplicates the same story arriving from multiple categories", async () => {
    process.env.NEWS_API_KEY = "test-key";
    globalThis.fetch = (async () => {
      return {
        ok: true,
        json: async () => ({
          articles: [
            {
              title: "Google AI search update rolls out",
              description: "Google changes AI search results for websites",
              source: { name: "TechNews" },
            },
            {
              title: "Google rolls out AI search update",
              description: "Websites see Google AI search changes",
              source: { name: "BizDaily" },
            },
          ],
        }),
      } as unknown as Response;
    }) as typeof fetch;

    const topics = await fetchTrendingTopics(10);
    assert.equal(topics.length, 1, "same story kept only once");
  });

  it("never pads with evergreen topics when few articles are relevant", async () => {
    process.env.NEWS_API_KEY = "test-key";
    globalThis.fetch = (async () => {
      return {
        ok: true,
        json: async () => ({
          articles: [
            {
              title: "New AI model beats benchmarks",
              description: "Artificial intelligence researchers release a faster model",
              source: { name: "TechNews" },
            },
          ],
        }),
      } as unknown as Response;
    }) as typeof fetch;

    const topics = await fetchTrendingTopics(5);
    assert.equal(topics.length, 1);
    assert.ok(!topics.some((t) => t.source === "Evergreen"));
  });

  it("returns NO topics when NewsAPI fails (skip, do not repeat)", async () => {
    process.env.NEWS_API_KEY = "test-key";
    globalThis.fetch = (async () => {
      throw new Error("network down");
    }) as typeof fetch;
    const topics = await fetchTrendingTopics(2);
    assert.deepEqual(topics, []);
  });
});
