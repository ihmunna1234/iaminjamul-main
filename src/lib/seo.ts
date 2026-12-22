const SITE = 'https://www.iaminjamul.com';

function setMeta(selector: string, attr: string, value: string) {
  document.querySelector(selector)?.setAttribute(attr, value);
}

/** Trim a meta description to ~155 chars on a word boundary. */
export function metaDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.-]+$/, '')}…`;
}

/** Strip a trailing numeric timestamp suffix (e.g. -1783610219964) that the
 * blog agent appended to Supabase slugs. The clean slug is canonical; the
 * timestamp URL 301-redirects to it (vercel.json) and still resolves in-app. */
export function cleanSlug(slug: string): string {
  return slug.replace(/-\d{10,}$/, '');
}

/** Canonical blog path: clean keyword slug when the post has one, else its id. */
export function blogPath(post: { id: string; slug?: string }): string {
  return `/blog/${cleanSlug(post.slug || post.id)}`;
}

/** Update title/description/canonical/OG/Twitter for SPA navigation. */
export function setPageMeta(opts: { title: string; desc: string; path: string; image?: string; type?: string; publishedTime?: string; modifiedTime?: string }) {
  const url = `${SITE}${opts.path}`;
  opts = { ...opts, desc: metaDescription(opts.desc) };
  document.title = opts.title;
  setMeta('meta[name="description"]', 'content', opts.desc);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:title"]', 'content', opts.title);
  setMeta('meta[property="og:description"]', 'content', opts.desc);
  setMeta('meta[name="twitter:title"]', 'content', opts.title);
  setMeta('meta[name="twitter:description"]', 'content', opts.desc);
  setMeta('meta[property="og:type"]', 'content', opts.type ?? 'website');
  setMeta('meta[property="og:image:alt"]', 'content', opts.title);
  // Article timestamps only on article pages; clear stale ones otherwise.
  for (const [prop, value] of [['article:published_time', opts.publishedTime], ['article:modified_time', opts.modifiedTime]] as const) {
    let el = document.querySelector(`meta[property="${prop}"]`);
    if (value) {
      if (!el) { el = document.createElement('meta'); el.setAttribute('property', prop); document.head.appendChild(el); }
      el.setAttribute('content', value);
    } else el?.remove();
  }
  if (opts.image) {
    const img = opts.image.startsWith('http') ? opts.image : `${SITE}${opts.image}`;
    setMeta('meta[property="og:image"]', 'content', img);
    setMeta('meta[name="twitter:image"]', 'content', img);
  }
}

/** Inject/replace a JSON-LD block by id; returns cleanup. Also removes any
 * prerendered/stale block of the same @type (e.g. homepage FAQPage carried
 * into a service page by SPA navigation) so a page never carries duplicate
 * or wrong-page structured data. @graph entity blocks have no top-level
 * @type and are never touched. */
export function injectSchema(id: string, data: unknown): () => void {
  document.getElementById(id)?.remove();
  const type = (data as { '@type'?: string } | null)?.['@type'];
  if (type) {
    document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
      try {
        if (JSON.parse(s.textContent || '{}')['@type'] === type) s.remove();
      } catch { /* unparseable block: leave it alone */ }
    });
  }
  const el = document.createElement('script');
  el.type = 'application/ld+json';
  el.id = id;
  el.textContent = JSON.stringify(data);
  document.head.appendChild(el);
  return () => el.remove();
}

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: `${SITE}${it.path}`,
  })),
});

export const faqSchema = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});
