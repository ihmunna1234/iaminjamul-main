const SITE = 'https://www.iaminjamul.com';

function setMeta(selector: string, attr: string, value: string) {
  document.querySelector(selector)?.setAttribute(attr, value);
}

/** Update title/description/canonical/OG/Twitter for SPA navigation. */
export function setPageMeta(opts: { title: string; desc: string; path: string; image?: string; type?: string }) {
  const url = `${SITE}${opts.path}`;
  document.title = opts.title;
  setMeta('meta[name="description"]', 'content', opts.desc);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:title"]', 'content', opts.title);
  setMeta('meta[property="og:description"]', 'content', opts.desc);
  setMeta('meta[name="twitter:title"]', 'content', opts.title);
  setMeta('meta[name="twitter:description"]', 'content', opts.desc);
  if (opts.type) setMeta('meta[property="og:type"]', 'content', opts.type);
  if (opts.image) {
    const img = opts.image.startsWith('http') ? opts.image : `${SITE}${opts.image}`;
    setMeta('meta[property="og:image"]', 'content', img);
    setMeta('meta[name="twitter:image"]', 'content', img);
  }
}

/** Inject/replace a JSON-LD block by id; returns cleanup. */
export function injectSchema(id: string, data: unknown): () => void {
  document.getElementById(id)?.remove();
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
