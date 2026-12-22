/**
 * writer.ts — AI daily-digest writer powered by OpenAI
 *
 * Takes the day's top tech + AI stories and generates ONE digest post:
 * a summary plus analysis of each important story, in the exact format
 * used by the portfolio site's blogData.ts.
 * Text is generated with GPT-4o and images with DALL-E 3, both using
 * the OPENAI_API_KEY environment variable. No other provider is used.
 */

import type { TrendingTopic } from "./trends.js";
import { buildDigestTitle, digestSlotFor } from "./digest.js";
import {
  AUTHOR_NAME,
  AUTHOR_ROLE,
  GUIDE_QUALITY_PROMPT_RULES,
  appendGuideSections,
  validateFaqs,
  validateGuideQuality,
  type GuideContentSection,
} from "./guide-quality.js";

// Must match the BlogPost interface in src/data/blogData.ts
export interface GeneratedBlogPost {
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  image: string;
  imageBuffer?: ArrayBuffer;
  readTime: string;
  author: string;
  authorRole: string;
  /** ISO timestamp written as both published_at and updated_at. */
  updatedAt: string;
  content: ContentSection[];
}

// "faq" items are "Question? | Answer" (guide-quality gate); the site
// renders them visibly and as FAQPage schema.
type ContentSection = GuideContentSection;

// Curated Unsplash images by category (free, no API key needed)
const CATEGORY_IMAGES: Record<string, string[]> = {
  SEO: [
    "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&h=400&fit=crop",
  ],
  "Web Development": [
    "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&h=400&fit=crop",
  ],
  Technology: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&h=400&fit=crop",
  ],
  Marketing: [
    "https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1557838923-2985c318be48?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=600&h=400&fit=crop",
  ],
  Education: [
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1434030216411-0b793f4b6f59?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=600&h=400&fit=crop",
  ],
  Freelancing: [
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop",
  ],
  Business: [
    "https://images.unsplash.com/photo-1444653614773-995cb1ef9efa?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=400&fit=crop",
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&h=400&fit=crop",
  ],
};

/** POST with a timeout and one retry on rate limits / server errors. */
async function fetchWithRetry(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.ok) return response;
      if (response.status !== 429 && response.status < 500) return response;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 2000));
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function generateImage(
  title: string,
  apiKey: string
): Promise<ArrayBuffer | null> {
  console.log(`  🎨  Generating image for: "${title}"`);

  try {
    const response = await fetchWithRetry(
      "https://api.openai.com/v1/images/generations",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "dall-e-3",
          prompt: `A modern, high-quality, vibrant flat illustration representing the concept of: ${title}. Premium aesthetic. No text in the image.`,
          n: 1,
          size: "1024x1024",
          response_format: "b64_json",
        }),
      },
      180_000
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error(
        `❌ OpenAI Image generation failed: ${response.status} - ${errText}`
      );
      return null;
    }

    const result = await response.json();
    const b64 = result.data[0].b64_json;
    // Slice to the exact bytes: small Buffers share a pooled ArrayBuffer.
    const buf = Buffer.from(b64, "base64");
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  } catch (err) {
    console.error(`❌ Error generating image:`, err);
    return null;
  }
}

function pickFallbackImage(category: string): string {
  const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES["Technology"];
  return images[Math.floor(Math.random() * images.length)];
}

function estimateReadTime(content: ContentSection[]): string {
  const totalWords = content.reduce((acc, section) => {
    if (section.text) return acc + section.text.split(" ").length;
    if (section.items) return acc + section.items.join(" ").split(" ").length;
    return acc;
  }, 0);
  const minutes = Math.max(3, Math.round(totalWords / 200));
  return `${minutes} min read`;
}

function validateDigest(
  parsed: {
    excerpt: string;
    tags: unknown;
    content: ContentSection[];
    faq: unknown;
  },
  storyCount: number
): void {
  validateFaqs(parsed.faq);
  if (!parsed.excerpt || !parsed.content?.length) {
    throw new Error("OpenAI response missing required fields");
  }
  if (!Array.isArray(parsed.tags)) {
    throw new Error("OpenAI response tags must be an array");
  }
  if (parsed.content.length < 8) {
    throw new Error(
      `Digest needs at least 8 sections, got ${parsed.content.length}`
    );
  }
  const lists = parsed.content.filter((s) => s.type === "list").length;
  const quotes = parsed.content.filter((s) => s.type === "quote").length;
  if (lists !== 1) throw new Error(`Digest needs exactly 1 list, got ${lists}`);
  if (quotes !== 1) {
    throw new Error(`Digest needs exactly 1 quote, got ${quotes}`);
  }
  // Every story must have its own heading (+1 allowed for "The bottom line")
  const headings = parsed.content.filter((s) => s.type === "heading").length;
  if (headings < storyCount) {
    throw new Error(
      `Digest needs a heading for each of the ${storyCount} stories, got ${headings}`
    );
  }
}

const DIGEST_PROMPT_TEMPLATE = (
  topics: TrendingTopic[],
  slot: string,
  dateLabel: string
) => `
You are Injamul Hoque, a Web Developer, SEO and AI Expert serving clients across Saudi Arabia. Write a daily digest of the most important tech and AI news for ${slot}, ${dateLabel}.

STORIES TO COVER (ranked by importance — cover them in this order):
${topics
  .map(
    (t, i) =>
      `${i + 1}. "${t.title}" (${t.category}) — ${t.description} [Source: ${t.source}]`
  )
  .join("\n")}

Write a digest post (800-1200 words) that:
- Opens with an ANSWER-FIRST intro paragraph: the single most important development and why it matters, stated directly in the first two sentences
- Covers EVERY story above: for each one, a heading with the story title,
  then a summary paragraph, then an analysis paragraph starting with
  "Why it matters:" — what this story means for developers, businesses,
  students, and professionals
- Is written in first person where appropriate (share your perspective)
- Is engaging, informative, and action-oriented, with practical takeaways
- Ends with a short conclusion paragraph

You MUST respond with ONLY valid JSON (no markdown, no code blocks, just raw JSON) in this exact structure:
{
  "excerpt": "A compelling 1-2 sentence summary naming the biggest stories (max 160 chars)",
  "tags": ["Daily Digest", "AI", "Technology", "tag4"],
  "faq": [
    { "q": "A real question a Saudi business owner would ask about these stories?", "a": "Direct 1-3 sentence answer." }
  ],
  "content": [
    { "type": "paragraph", "text": "Intro paragraph..." },
    { "type": "heading", "text": "First story title..." },
    { "type": "paragraph", "text": "Summary of the first story..." },
    { "type": "paragraph", "text": "Why it matters: analysis of the first story..." },
    { "type": "heading", "text": "Second story title..." },
    { "type": "paragraph", "text": "Summary..." },
    { "type": "paragraph", "text": "Why it matters: analysis..." },
    { "type": "list", "items": ["Key takeaway 1", "Key takeaway 2", "Key takeaway 3", "Key takeaway 4"] },
    { "type": "quote", "text": "An insightful quote related to today's news" },
    { "type": "paragraph", "text": "Conclusion paragraph..." }
  ]
}

${GUIDE_QUALITY_PROMPT_RULES}

Rules:
- content must have at least 8 sections
- "faq" must have 3-5 items; do NOT put FAQ, Sources, author bio, or service links inside "content" — those sections are appended by the system
- Include exactly 1 list (the "Key takeaways" list) and exactly 1 quote
- Use headings ONLY for story titles, plus optionally one final heading "The bottom line" before the conclusion
- Every story above must have its own heading + summary + analysis
- tags must be 3-5 relevant keywords (no hashtags), and MUST include "Daily Digest"
- Do NOT invent stories: only cover the stories listed above
`;

/**
 * Write ONE daily digest from the day's top stories.
 * The title is fixed by the slot + date (not generated) so runs are
 * idempotent: the same slot on the same day always has the same title.
 */
export async function writeDailyDigest(
  topics: TrendingTopic[],
  date: Date
): Promise<GeneratedBlogPost> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY environment variable is not set");
  if (topics.length === 0) {
    throw new Error("writeDailyDigest needs at least one story");
  }

  const slot = digestSlotFor(date);
  const title = buildDigestTitle(date, slot);
  const dateLabel = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  console.log(`  ✍️  Writing ${slot} digest using OpenAI (${topics.length} stories)`);

  const prompt = DIGEST_PROMPT_TEMPLATE(topics, slot, dateLabel);

  const response = await fetchWithRetry(
    "https://api.openai.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are Injamul Hoque's blog writing assistant. You must output only a valid JSON object matching the requested schema.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
      }),
    },
    120_000
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API failed: ${response.status} - ${errText}`);
  }

  const result = await response.json();
  const jsonText = result.choices?.[0]?.message?.content?.trim();

  if (!jsonText) {
    throw new Error("OpenAI returned an empty response");
  }

  let parsed: {
    excerpt: string;
    tags: unknown;
    content: ContentSection[];
    faq: unknown;
  };
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    console.error("❌ OpenAI returned invalid JSON:", jsonText.slice(0, 300));
    throw new Error("Failed to parse OpenAI response as JSON");
  }

  // The digest title is fixed by slot + date (not generated) — validate the
  // generated fields only, never the unused title GPT may return.
  validateDigest(parsed, topics.length);

  const imageBuffer = await generateImage(title, apiKey);
  const fallbackImage = pickFallbackImage("Technology");

  const tags = Array.from(
    new Set([
      "Daily Digest",
      ...(Array.isArray(parsed.tags) ? parsed.tags : []),
      "AI",
      "Technology",
    ])
  ).slice(0, 5);

  // Guide-quality gate (Month 3 #2): append the deterministic FAQ /
  // Sources / service-link / author-bio sections, then validate the
  // whole post. A draft that fails throws here and is never saved —
  // dry-run stays the default and --publish is still required to post.
  const content = appendGuideSections(
    parsed.content,
    validateFaqs(parsed.faq),
    topics,
    "Technology"
  );
  validateGuideQuality(content, topics, date);

  const blogPost: GeneratedBlogPost = {
    title,
    excerpt: parsed.excerpt,
    category: "Technology",
    tags,
    image: fallbackImage, // Will be overwritten if imageBuffer is uploaded successfully
    imageBuffer: imageBuffer || undefined,
    readTime: estimateReadTime(content),
    author: AUTHOR_NAME,
    authorRole: AUTHOR_ROLE,
    updatedAt: date.toISOString(),
    content,
  };

  return blogPost;
}
