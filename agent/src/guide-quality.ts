/**
 * guide-quality.ts — Month 3 #2 guide-quality rules for the blog agent.
 *
 * Every post the agent drafts must meet the same bar as a guide:
 *  1. Answer-first intro (direct answer in the first paragraph, no fluff)
 *  2. Sources cited (the real stories used, with links when available)
 *  3. Author bio (Injamul Hoque, Web Developer, SEO and AI Expert, Saudi Arabia)
 *  4. Service links (the relevant service page + /contact, descriptive anchors)
 *  5. FAQ section (rendered on the site with FAQPage schema)
 *  6. Updated date (published_at + updated_at written together; the site
 *     shows "Updated <date>" whenever a post is later revised)
 *  7. No dated/stale titles: guide titles carry no year/date, and story
 *     headings must not carry a past year (e.g. "SEO strategies in 2025"
 *     published in 2026). The daily-digest title itself is dated by design
 *     (slot + date makes runs idempotent and prevents duplicate posts) —
 *     it is a news digest, not an evergreen guide, so it is exempt; the
 *     stale-year guard applies to its story headings.
 *
 * Deterministic sections (sources, author bio, service links) are appended
 * by code, never trusted to the model. The validator below is a hard gate:
 * a draft that fails is not saved, even with --publish. Dry-run stays the
 * default and posting still requires the explicit --publish flag.
 */

import type { TrendingTopic } from "./trends.js";

export interface GuideContentSection {
  type: "paragraph" | "heading" | "list" | "quote" | "faq";
  text?: string;
  items?: string[];
}

export interface GuideFaq {
  q: string;
  a: string;
}

export const AUTHOR_NAME = "Injamul Hoque";
export const AUTHOR_ROLE = "Web Developer, SEO and AI Expert";
export const AUTHOR_BIO =
  "About the author: Injamul Hoque is a Web Developer, SEO and AI Expert " +
  "serving clients across Saudi Arabia. He builds fast, SEO-ready websites " +
  "and helps businesses get found on Google and in AI answers.";

/** Category → the one service page that post should primarily link to. */
export const SERVICE_FOR_CATEGORY: Record<
  string,
  { path: string; anchor: string }
> = {
  SEO: { path: "/seo-services-saudi-arabia", anchor: "SEO services in Saudi Arabia" },
  "Web Development": {
    path: "/web-development-saudi-arabia",
    anchor: "web development in Saudi Arabia",
  },
  Technology: { path: "/ai-expert-saudi-arabia", anchor: "AI expert services in Saudi Arabia" },
  Marketing: { path: "/seo-services-saudi-arabia", anchor: "SEO services in Saudi Arabia" },
  Business: { path: "/web-development-saudi-arabia", anchor: "web development in Saudi Arabia" },
  Freelancing: { path: "/ai-expert-saudi-arabia", anchor: "AI expert services in Saudi Arabia" },
  Education: { path: "/web-development-saudi-arabia", anchor: "web development in Saudi Arabia" },
};

export function serviceForCategory(category: string) {
  return SERVICE_FOR_CATEGORY[category] ?? SERVICE_FOR_CATEGORY.Technology;
}

/** Prompt block: the rules the model itself is responsible for. */
export const GUIDE_QUALITY_PROMPT_RULES = `
Guide-quality rules (all mandatory):
- ANSWER-FIRST INTRO: the first paragraph must state the direct answer /
  the most important development immediately. No fluff openers such as
  "In today's fast-paced world", "Welcome", "In this article", or
  "Are you looking for". A reader who stops after paragraph one must
  already know the main point.
- SOURCES: only cover the stories listed above and name the source of
  each claim in the text (for example "according to <source>"). Never
  invent a source, statistic, quote, client, or result.
- NO DATED OR STALE TITLES: story headings must not contain a past year
  or a date. Write timeless headings; the publish date is shown by the
  site, not baked into titles.
- FAQ: include a "faq" array of 3-5 real questions a Saudi business
  owner would ask about these stories, each with a direct 1-3 sentence
  answer. No invented prices, metrics, or ranking guarantees.
- English only. Positioning is Saudi Arabia as a whole, never one city
  as the base. No fake claims, testimonials, or numbers.
`.trim();

const FLUFF_OPENERS = [
  "in today's",
  "in todays",
  "welcome",
  "in this article",
  "in this post",
  "in this guide",
  "are you looking",
  "have you ever",
  "in the ever-evolving",
  "in the fast-paced",
  "in a world",
];

/** A guide title must not bake in a year or a calendar date. */
export function assertNoDatedGuideTitle(title: string): void {
  if (/\b(19|20)\d{2}\b/.test(title)) {
    throw new Error(`Guide title must not contain a year: "${title}"`);
  }
  if (
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(
      title
    )
  ) {
    throw new Error(`Guide title must not contain a month/date: "${title}"`);
  }
}

/** Story headings must not carry a stale (past) year. */
export function assertNoStaleYearHeadings(
  content: GuideContentSection[],
  now: Date
): void {
  const currentYear = now.getUTCFullYear();
  for (const section of content) {
    if (section.type !== "heading" || !section.text) continue;
    for (const match of section.text.matchAll(/\b(19|20)\d{2}\b/g)) {
      if (Number(match[0]) < currentYear) {
        throw new Error(
          `Stale year ${match[0]} in heading "${section.text}" (current year ${currentYear})`
        );
      }
    }
  }
}

export function validateFaqs(faq: unknown): GuideFaq[] {
  if (!Array.isArray(faq) || faq.length < 3 || faq.length > 5) {
    throw new Error(
      `Guide needs a faq array of 3-5 items, got ${
        Array.isArray(faq) ? faq.length : typeof faq
      }`
    );
  }
  for (const item of faq as GuideFaq[]) {
    if (!item?.q?.trim().endsWith("?")) {
      throw new Error(`FAQ question must end with "?": "${item?.q}"`);
    }
    if (!item?.a || item.a.trim().length < 30) {
      throw new Error(`FAQ answer too short for: "${item.q}"`);
    }
  }
  return faq as GuideFaq[];
}

/**
 * Append the deterministic guide sections the model must not improvise:
 * FAQ, Sources (real stories + links), service links, author bio.
 * Internal/external links use markdown-style [anchor](url), which the
 * site renders as real links (BlogPost + prerender).
 */
export function appendGuideSections(
  content: GuideContentSection[],
  faq: GuideFaq[],
  topics: TrendingTopic[],
  category: string
): GuideContentSection[] {
  const service = serviceForCategory(category);
  const sourceItems = topics.map((t) =>
    t.url ? `[${t.source}: ${t.title}](${t.url})` : `${t.source}: ${t.title}`
  );
  return [
    ...content,
    { type: "heading", text: "Frequently asked questions" },
    { type: "faq", items: faq.map((f) => `${f.q} | ${f.a}`) },
    { type: "heading", text: "Sources" },
    { type: "list", items: sourceItems },
    {
      type: "paragraph",
      text:
        `Need help applying this in your business? See my ` +
        `[${service.anchor}](${service.path}), or ` +
        `[start a project](/contact) and tell me about your website and goals.`,
    },
    { type: "paragraph", text: AUTHOR_BIO },
  ];
}

/** Hard quality gate. Throws with the exact failed rule; nothing is saved. */
export function validateGuideQuality(
  content: GuideContentSection[],
  topics: TrendingTopic[],
  now: Date
): void {
  const first = content.find((s) => s.type === "paragraph");
  if (!first?.text || first.text.trim().length < 40) {
    throw new Error("Guide intro must be an answer-first paragraph (40+ chars)");
  }
  const opener = first.text.trim().toLowerCase();
  const fluff = FLUFF_OPENERS.find((f) => opener.startsWith(f));
  if (fluff) {
    throw new Error(
      `Guide intro must be answer-first, not a fluff opener ("${fluff}...")`
    );
  }

  assertNoStaleYearHeadings(content, now);

  const faqSection = content.find((s) => s.type === "faq");
  if (!faqSection?.items || faqSection.items.length < 3) {
    throw new Error("Guide needs a FAQ section with at least 3 questions");
  }

  const sourcesHeading = content.findIndex(
    (s) => s.type === "heading" && s.text?.trim().toLowerCase() === "sources"
  );
  const sourcesList =
    sourcesHeading >= 0 ? content[sourcesHeading + 1] : undefined;
  const expectedSources = Math.min(3, topics.length);
  if (
    !sourcesList ||
    sourcesList.type !== "list" ||
    (sourcesList.items?.length ?? 0) < expectedSources
  ) {
    throw new Error(
      `Guide needs a Sources list citing the stories used (at least ${expectedSources})`
    );
  }

  const allText = content
    .map((s) => [s.text ?? "", ...(s.items ?? [])].join(" "))
    .join("\n");
  if (!allText.includes("](/contact)")) {
    throw new Error("Guide needs a descriptive link to /contact");
  }
  const servicePaths = Object.values(SERVICE_FOR_CATEGORY).map((s) => s.path);
  if (!servicePaths.some((p) => allText.includes(`](${p})`))) {
    throw new Error("Guide needs a descriptive link to a relevant service page");
  }
  if (!allText.includes(AUTHOR_BIO)) {
    throw new Error("Guide needs the author bio section");
  }
}
