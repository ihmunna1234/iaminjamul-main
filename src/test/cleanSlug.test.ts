import { describe, it, expect } from "vitest";
import { cleanSlug, blogPath } from "@/lib/seo";

describe("cleanSlug", () => {
  it("strips the blog agent's numeric timestamp suffix", () => {
    expect(cleanSlug("harnessing-ai-for-transformative-seo-strategies-in-2025-1783610219964"))
      .toBe("harnessing-ai-for-transformative-seo-strategies-in-2025");
    expect(cleanSlug("tech-ai-daily-digest-evening-20-december-2026-1797790277655"))
      .toBe("tech-ai-daily-digest-evening-20-december-2026");
  });

  it("leaves clean keyword slugs untouched", () => {
    expect(cleanSlug("ai-seo-aeo-saudi-arabia")).toBe("ai-seo-aeo-saudi-arabia");
    expect(cleanSlug("future-of-digital-marketing")).toBe("future-of-digital-marketing");
    expect(cleanSlug("seo-best-practices-small-businesses")).toBe("seo-best-practices-small-businesses");
  });

  it("blogPath prefers the clean slug and falls back to id", () => {
    expect(blogPath({ id: "1", slug: "future-of-digital-marketing" }))
      .toBe("/blog/future-of-digital-marketing");
    expect(blogPath({ id: "abc", slug: "some-post-1783610219964" })).toBe("/blog/some-post");
    expect(blogPath({ id: "local-seo-saudi-arabia" })).toBe("/blog/local-seo-saudi-arabia");
  });
});
