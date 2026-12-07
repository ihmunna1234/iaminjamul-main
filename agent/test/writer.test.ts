import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { writeDailyDigest } from "../src/writer.js";
import type { TrendingTopic } from "../src/trends.js";

const TOPICS: TrendingTopic[] = [
  { title: "AI agents write production code", description: "Agents now ship real features", source: "TechNews", category: "Technology" },
  { title: "Google updates search ranking", description: "Core update rolls out", source: "SearchDaily", category: "SEO" },
  { title: "React 20 ships", description: "New compiler features", source: "DevWeekly", category: "Web Development" },
  { title: "Freelance rates rise in 2026", description: "Demand for developers grows", source: "WorkLife", category: "Freelancing" },
  { title: "Startup funding rebounds", description: "VC money returns to seed stage", source: "BizWire", category: "Business" },
];

function digestJson(topics: TrendingTopic[] = TOPICS) {
  const content: Array<Record<string, unknown>> = [
    { type: "paragraph", text: "Today in tech and AI, five stories stood out." },
  ];
  for (const t of topics) {
    content.push({ type: "heading", text: t.title });
    content.push({ type: "paragraph", text: `Summary of ${t.title}.` });
    content.push({ type: "paragraph", text: `Why it matters: ${t.title} changes things.` });
  }
  content.push({
    type: "list",
    items: ["Takeaway one", "Takeaway two", "Takeaway three"],
  });
  content.push({ type: "quote", text: "AI is the new electricity." });
  content.push({ type: "paragraph", text: "That is all for this digest." });
  return {
    title: "Morning digest title (overwritten by writer)",
    excerpt: "Five big tech and AI stories, summarised and analysed.",
    tags: ["AI", "Technology", "Daily Digest"],
    content,
  };
}

describe("writeDailyDigest", () => {
  const origKey = process.env.OPENAI_API_KEY;
  const origFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = "test-key";
  });

  afterEach(() => {
    if (origKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = origKey;
    globalThis.fetch = origFetch;
  });

  function mockOpenAI(chatBody: unknown, imageOk = false) {
    globalThis.fetch = (async (url: unknown) => {
      const u = String(url);
      if (u.includes("/chat/completions")) {
        return {
          ok: true,
          json: async () => ({
            choices: [{ message: { content: JSON.stringify(chatBody) } }],
          }),
        } as unknown as Response;
      }
      // image generation
      if (!imageOk) {
        return { ok: false, status: 500, text: async () => "boom" } as unknown as Response;
      }
      return {
        ok: true,
        json: async () => ({
          data: [{ b64_json: Buffer.from("fake-png-bytes").toString("base64") }],
        }),
      } as unknown as Response;
    }) as typeof fetch;
  }

  it("throws when OPENAI_API_KEY is not set", async () => {
    delete process.env.OPENAI_API_KEY;
    await assert.rejects(
      () => writeDailyDigest(TOPICS, new Date("2026-12-07T09:00:00Z")),
      /OPENAI_API_KEY/
    );
  });

  it("throws when OpenAI returns invalid JSON", async () => {
    globalThis.fetch = (async () => ({
      ok: true,
      json: async () => ({ choices: [{ message: { content: "not json at all" } }] }),
    })) as typeof fetch;
    await assert.rejects(
      () => writeDailyDigest(TOPICS, new Date("2026-12-07T09:00:00Z")),
      /Failed to parse/
    );
  });

  it("builds a valid digest with slot + date title, 1 list, 1 quote", async () => {
    mockOpenAI(digestJson());
    const date = new Date("2026-12-07T09:00:00Z");
    const post = await writeDailyDigest(TOPICS, date);

    assert.ok(post.title.includes("Morning"), "title names the slot");
    assert.ok(post.title.includes("7 December 2026"), "title names the date");
    assert.equal(post.category, "Technology");
    assert.ok(post.tags.includes("Daily Digest"));
    assert.equal(post.author, "Injamul Hoque");
    assert.ok(post.readTime.endsWith("min read"));

    const sections = post.content;
    assert.ok(sections.length >= 8, `expected >=8 sections, got ${sections.length}`);
    assert.equal(sections.filter((s) => s.type === "list").length, 1);
    assert.equal(sections.filter((s) => s.type === "quote").length, 1);

    // Every story heading is followed by a summary + an analysis paragraph
    const headings = sections.filter((s) => s.type === "heading");
    assert.equal(headings.length, 5, "one heading per story");
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].type === "heading") {
        assert.equal(sections[i + 1]?.type, "paragraph", "summary follows heading");
        assert.equal(sections[i + 2]?.type, "paragraph", "analysis follows summary");
      }
    }

    // Image generation failed in this mock -> Unsplash fallback image is used
    assert.ok(post.image.startsWith("https://images.unsplash.com/"));
    assert.equal(post.imageBuffer, undefined);
  });

  it("rejects a digest that does not cover every story", async () => {
    // GPT returned headings for only 2 of the 5 stories
    mockOpenAI(digestJson(TOPICS.slice(0, 2)));
    await assert.rejects(
      () => writeDailyDigest(TOPICS, new Date("2026-12-07T09:00:00Z")),
      /heading for each of the 5 stories/
    );
  });

  it("rejects a digest with non-array tags", async () => {
    const bad = digestJson();
    bad.tags = "not-an-array" as unknown as string[];
    mockOpenAI(bad);
    await assert.rejects(
      () => writeDailyDigest(TOPICS, new Date("2026-12-07T09:00:00Z")),
      /tags must be an array/
    );
  });

  it("uses the DALL-E image when generation succeeds", async () => {
    mockOpenAI(digestJson(), true);
    const post = await writeDailyDigest(TOPICS, new Date("2026-12-07T15:00:00Z"));
    assert.ok(post.title.includes("Afternoon"));
    assert.ok(post.imageBuffer instanceof ArrayBuffer);
  });
});
