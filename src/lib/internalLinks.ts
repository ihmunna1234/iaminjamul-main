/**
 * internalLinks.ts — Month 3 #4 internal-link hub (shared data + helpers).
 *
 * One source of truth for service links so every blog post links to the
 * service that actually matches its topic (descriptive anchor, no keyword
 * stuffing, no duplicates), and guide content can carry real links.
 * Service pages already link back to relevant articles + /contact
 * (ServicePage.tsx, verified 23 Dec 2026) — this file covers the
 * blog → service direction and the /blogs hub.
 */

export interface ServiceLink {
  path: string;
  /** Short label for pill/nav-style links. */
  label: string;
  /** Descriptive anchor for in-context links. */
  anchor: string;
}

export const SERVICE_LINKS: ServiceLink[] = [
  {
    path: '/seo-services-saudi-arabia',
    label: 'SEO Services Saudi Arabia',
    anchor: 'SEO services in Saudi Arabia',
  },
  {
    path: '/web-development-saudi-arabia',
    label: 'Web Development Saudi Arabia',
    anchor: 'web development in Saudi Arabia',
  },
  {
    path: '/ai-expert-saudi-arabia',
    label: 'AI Expert Saudi Arabia',
    anchor: 'AI expert services in Saudi Arabia',
  },
];

const CATEGORY_SERVICE_PATH: Record<string, string> = {
  SEO: '/seo-services-saudi-arabia',
  'Web Development': '/web-development-saudi-arabia',
  Technology: '/ai-expert-saudi-arabia',
  Marketing: '/seo-services-saudi-arabia',
  Business: '/web-development-saudi-arabia',
  Freelancing: '/ai-expert-saudi-arabia',
  Education: '/web-development-saudi-arabia',
};

/** The one service page most relevant to a post's category/topic. */
export function relevantServiceFor(post: {
  category: string;
  title?: string;
  tags?: string[];
}): ServiceLink {
  const byCategory = CATEGORY_SERVICE_PATH[post.category];
  if (byCategory) {
    return SERVICE_LINKS.find((s) => s.path === byCategory) ?? SERVICE_LINKS[0];
  }
  const haystack = `${post.title ?? ''} ${(post.tags ?? []).join(' ')}`.toLowerCase();
  if (/\b(ai|aeo|automation|chatgpt)\b/.test(haystack)) return SERVICE_LINKS[2];
  if (/\b(wordpress|react|website|web development)\b/.test(haystack)) return SERVICE_LINKS[1];
  return SERVICE_LINKS[0];
}

/** Other services, for secondary links — never repeats the primary. */
export function otherServices(primary: ServiceLink): ServiceLink[] {
  return SERVICE_LINKS.filter((s) => s.path !== primary.path);
}

export interface ContentSectionLike {
  type: string;
  text?: string;
  items?: string[];
}

/**
 * FAQ pairs from a guide's `faq` content section (items are
 * "Question? | Answer", written by the blog agent's guide-quality gate).
 * Returns [] for older posts without one — no FAQ schema is invented.
 */
export function extractFaqs(
  content: ContentSectionLike[] | undefined
): { q: string; a: string }[] {
  if (!Array.isArray(content)) return [];
  const section = content.find((s) => s.type === 'faq');
  if (!section?.items) return [];
  return section.items
    .map((item) => {
      const split = item.indexOf(' | ');
      if (split < 0) return null;
      const q = item.slice(0, split).trim();
      const a = item.slice(split + 3).trim();
      return q.endsWith('?') && a.length >= 10 ? { q, a } : null;
    })
    .filter((f): f is { q: string; a: string } => f !== null);
}

export type InlineSegment =
  | { type: 'text'; text: string }
  | { type: 'link'; text: string; href: string; external: boolean };

const INLINE_LINK = /\[([^\]]+)\]\((\/[^\s)]*|https:\/\/[^\s)]+)\)/g;

/**
 * Parse markdown-style [anchor](url) links in guide text into segments.
 * Only site-relative paths and https URLs become links; anything else
 * (javascript:, http:, bare brackets) stays plain text.
 */
export function parseInlineLinks(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    const index = match.index ?? 0;
    if (index > last) segments.push({ type: 'text', text: text.slice(last, index) });
    const href = match[2];
    segments.push({
      type: 'link',
      text: match[1],
      href,
      external: href.startsWith('https://'),
    });
    last = index + match[0].length;
  }
  if (last < text.length) segments.push({ type: 'text', text: text.slice(last) });
  return segments.length ? segments : [{ type: 'text', text }];
}
