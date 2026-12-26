// Prerender crawlable shells for service pages, blog list, every blog
// article, 404 — plus sitemap.xml (with lastmod) and llms.txt.
// Blog data: Supabase REST at build time when VITE_SUPABASE_URL /
// VITE_SUPABASE_ANON_KEY are present (Vercel env), else static blogData.ts.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SITE = 'https://www.iaminjamul.com';
const home = readFileSync('dist/index.html', 'utf8');
const esc = (s = '') => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// JSON inside <script> must not be able to close the element: a title
// containing "</script>" would otherwise break out into live HTML (XSS
// from a compromised/typo'd Supabase row). \u003c etc. are valid JSON
// string escapes, so parsers still read the original values.
const safeJson = (v) => JSON.stringify(v)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
// Only allow http(s) or site-relative image URLs, with no characters that
// could break out of an attribute; anything else falls back to the default.
const abs = (p) => {
  const v = String(p || '').trim();
  if (/^https?:\/\/[^\s"'<>]+$/i.test(v)) return v;
  if (/^\/(?!\/)[^\s"'<>]*$/.test(v)) return `${SITE}${v}`;
  return `${SITE}/gallery/profile-photo-CKHWKAEt.jpg`;
};
// Meta description: ~155 chars on a word boundary (excerpts can be longer).
const metaDesc = (t = '') => {
  const clean = String(t).replace(/\s+/g, ' ').trim();
  if (clean.length <= 155) return clean;
  const cut = clean.slice(0, 154);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.-]+$/, '')}…`;
};
// JSON-LD inside <script>: neutralise </script> breakouts from DB content.
// Real content-change dates for sitemap lastmod — NOT the build date.
// Bump these by hand when the homepage / service copy actually changes;
// blog dates come from the posts themselves.
const CONTENT_LAST_MODIFIED = { home: '2026-12-24', services: '2026-12-23', blogs: '2026-12-27' };

// Remove the homepage FAQPage JSON-LD block (only valid where FAQ is visible).
const stripFaq = (html) =>
  html.replace(/<!-- FAQ Structured Data[^>]*-->\s*<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/, '');

// Prerendered page schema must carry the same id React's injectSchema uses,
// so hydration replaces it instead of duplicating the same JSON-LD block.
const SCHEMA_IDS = {
  Service: 'service-schema',
  BreadcrumbList: 'breadcrumb-schema',
  FAQPage: 'service-faq-schema',
  ContactPage: 'contact-schema',
  ItemList: 'blog-itemlist-schema',
  BlogPosting: 'blogposting-schema',
};

const swap = (html, { title, desc, url, body, image, type = 'website', schema = [], publishedTime, modifiedTime }) => {
  desc = metaDesc(desc);
  const attr = (re, value) => (h) => h.replace(re, (_m, pre, post) => `${pre}${esc(value)}${post}`);
  let out = html
    .replace(/<!-- initial-preloader:start -->[\s\S]*?<!-- initial-preloader:end -->/g, '')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<div id="root">[\s\S]*?<\/main><\/div>/, () => `<div id="root">${body}</div>`);
  for (const [re, value] of [
    [/(<meta name="description" content=")[^"]*(")/, desc],
    [/(<link rel="canonical" href=")[^"]*(")/, url],
    [/(<meta property="og:type" content=")[^"]*(")/, type],
    [/(<meta property="og:url" content=")[^"]*(")/, url],
    [/(<meta property="og:title" content=")[^"]*(")/, title],
    [/(<meta property="og:description" content=")[^"]*(")/, desc],
    [/(<meta property="og:image:alt" content=")[^"]*(")/, title],
    [/(<meta name="twitter:title" content=")[^"]*(")/, title],
    [/(<meta name="twitter:description" content=")[^"]*(")/, desc],
  ]) out = attr(re, value)(out);
  if (image) {
    out = attr(/(<meta property="og:image" content=")[^"]*(")/, abs(image))(out);
    out = attr(/(<meta name="twitter:image" content=")[^"]*(")/, abs(image))(out);
    out = out
      .replace(/\s*<meta property="og:image:width"[^>]*>/, '')
      .replace(/\s*<meta property="og:image:height"[^>]*>/, '');
  }
  const articleMeta = [
    publishedTime && `<meta property="article:published_time" content="${esc(publishedTime)}" />`,
    modifiedTime && `<meta property="article:modified_time" content="${esc(modifiedTime)}" />`,
  ].filter(Boolean).join('\n    ');
  if (articleMeta) out = out.replace('</head>', () => `    ${articleMeta}\n  </head>`);
  if (schema.length) {
    const blocks = schema
      .map((s) => `<script type="application/ld+json"${SCHEMA_IDS[s['@type']] ? ` id="${SCHEMA_IDS[s['@type']]}"` : ''}>${safeJson(s)}</script>`)
      .join('\n    ');
    out = out.replace('</head>', () => `    ${blocks}\n  </head>`);
  }
  return out;
};

const breadcrumb = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE}${it.path}`,
  })),
});
const faqSchema = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

// ---------- blog data ----------
async function fetchPosts() {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (url && key) {
    try {
      const res = await fetch(`${url}/rest/v1/blog_posts?select=*&order=published_at.desc`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
      });
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length) {
          console.log(`prerender: ${rows.length} posts from Supabase`);
          const supabasePosts = rows.map((r) => ({
            id: String(r.id),
            rawSlug: typeof r.slug === 'string' && /^[a-z0-9-]+$/.test(r.slug) ? r.slug : '',
            slug: typeof r.slug === 'string' && /^[a-z0-9-]+$/.test(r.slug) ? r.slug.replace(/-\d{10,}$/, '') : '',
            title: String(r.title), excerpt: String(r.excerpt || ''),
            date: String(r.published_at || '').split('T')[0],
            modified: String(r.updated_at || r.published_at || '').split('T')[0],
            category: String(r.category || ''),
            image: String(r.image || ''), tags: Array.isArray(r.tags) ? r.tags : [],
            content: Array.isArray(r.content) ? r.content : [],
          }));
          // Static posts (blogData.ts) are real published articles too —
          // merge them in so every post gets a prerendered shell, sitemap
          // entry and llms.txt line. Supabase wins on slug/id/title clash.
          const seen = new Set(supabasePosts.flatMap((x) => [x.slug, x.id, x.title.toLowerCase()]).filter(Boolean));
          const extra = staticPosts().filter((x) => ![x.slug, x.id, x.title.toLowerCase()].some((k) => k && seen.has(k)));
          console.log(`prerender: + ${extra.length} static posts merged`);
          return [...supabasePosts, ...extra];
        }
      }
      console.warn('prerender: Supabase fetch not usable, using static blogData');
    } catch (e) {
      console.warn('prerender: Supabase fetch failed, using static blogData:', e.message);
    }
  }
  return staticPosts();
}

function staticPosts() {
  // Parse id/title/excerpt/date/category/image from blogData.ts
  const src = readFileSync('src/data/blogData.ts', 'utf8');
  const posts = [];
  const re = /id:\s*'([^']+)',(?:\s*slug:\s*'([^']+)',)?\s*\n?\s*title:\s*'((?:[^'\\]|\\.)*)',\s*\n?\s*excerpt:\s*'((?:[^'\\]|\\.)*)',\s*\n?\s*date:\s*'([^']+)'(?:,\s*category:\s*'([^']+)')?(?:,\s*image:\s*'([^']+)')?/g;
  let m;
  while ((m = re.exec(src))) {
    posts.push({
      id: m[1], slug: m[2] || '', rawSlug: m[2] || '', title: m[3].replace(/\\'/g, "'"), excerpt: m[4].replace(/\\'/g, "'"),
      date: m[5], modified: m[5], category: m[6] || '', image: m[7] || '', tags: [], content: [],
    });
  }
  // Fill category/image where formatting differed
  for (const p of posts) {
    if (!p.category) p.category = (src.match(new RegExp(`id: '${p.id}'[\\s\\S]*?category: '([^']+)'`)) || [])[1] || '';
    if (!p.image) p.image = (src.match(new RegExp(`id: '${p.id}'[\\s\\S]*?image: '([^']+)'`)) || [])[1] || '';
  }
  console.log(`prerender: ${posts.length} posts from static blogData`);
  return posts;
}

const SLUG = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const posts = (await fetchPosts())
  .filter((p) => p.title.trim() !== 'Your New Blog Title Here')
  .filter((p) => {
    if (SLUG.test(p.id)) return true;
    console.warn(`prerender: skipping post with unsafe id ${JSON.stringify(p.id)}`);
    return false;
  })
  .map((p) => ({
    ...p,
    date: /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : '',
    tags: (p.tags || []).map((t) => String(t)),
  }));
// Canonical blog key: keyword slug when present (Supabase `slug` column),
// else the id. Duplicate slugs fall back to the id so no page overwrites another.
const seenKeys = new Set();
for (const p of posts) {
  p.key = p.slug && !seenKeys.has(p.slug) ? p.slug : p.id;
  seenKeys.add(p.key);
}
const blogUrl = (p) => `${SITE}/blog/${p.key}`;

// ---------- service pages (content mirrors src/pages/ServicePage.tsx) ----------
const CITIES = 'Riyadh, Jeddah, Makkah, Madinah, Dammam, Khobar, and businesses across Saudi Arabia';
const services = [
  {
    file: 'dist/seo-services-saudi-arabia.html', path: '/seo-services-saudi-arabia', image: '/images/blog/seo.png',
    title: 'SEO Services Saudi Arabia | Injamul Hoque',
    desc: 'SEO services in Saudi Arabia by Injamul Hoque, Web Developer, SEO and AI Expert: technical SEO, local SEO, AI SEO and AEO to grow Google visibility and enquiries.',
    h1: 'SEO Services Saudi Arabia', serviceType: 'Search Engine Optimization',
    intro: 'I help businesses in Saudi Arabia get found on Google and in AI answers. My SEO services in Saudi Arabia combine technical fixes, keyword-led content, local SEO, and AI SEO/AEO — practical work, measured by visibility and enquiries, not vanity reports.',
    points: [
      ['Technical SEO', 'Site speed, indexing, canonicals, structured data, and crawl fixes so Google can read your site properly.'],
      ['Local SEO Saudi Arabia', 'Google Business Profile, location pages, and local keywords so nearby customers find you first.'],
      ['AI SEO / AEO', 'Answer-first content, schema, and llms.txt so AI tools can understand and cite your business.'],
      ['Content & Keywords', 'Keyword research for Saudi Arabia search demand, then pages and articles built around what buyers actually search.'],
    ],
    sections: [
      ['What SEO services do you offer in Saudi Arabia?', 'Technical SEO, local SEO, keyword-led content, and AI SEO/AEO. That covers crawl and indexing fixes, Google Business Profile and local keywords, service and location pages built around real Saudi search demand, and answer-first content with structured data so AI tools can cite your business.'],
      ['Which areas do you serve?', `I work with businesses in ${CITIES}. Most work is done remotely, with communication on WhatsApp, email, and video calls.`],
      ['How does the SEO process work?', 'First an audit of technical health, indexing, and current visibility. Then keyword and competitor research for your Saudi market. Then fixes in priority order: technical issues, page titles and headings, internal links, schema, and content. Finally, monitoring and reporting on visibility and enquiries so you can see what changed.'],
      ['What is AI SEO / AEO and why does it matter?', 'AEO (Answer Engine Optimization) structures your website so AI systems understand who you are, what you offer, and where you offer it, then cite you in answers. Clear headings, direct answers, Person/Service schema, and an llms.txt file all help. Customers in Saudi Arabia increasingly ask AI tools for recommendations, not only Google.'],
    ],
    faqs: [
      { q: 'How long does SEO take to show results in Saudi Arabia?', a: 'Technical fixes can improve indexing within weeks. Ranking and enquiry growth usually builds over a few months, depending on competition in your city and niche. I report visibility and enquiries so progress is visible, not promised overnight.' },
      { q: 'Do you offer local SEO for Google Maps?', a: 'Yes. Local SEO includes Google Business Profile setup and optimisation, local keywords, reviews guidance, and location pages so nearby customers in Saudi Arabia find you first.' },
      { q: 'Can you help my business appear in AI answers?', a: 'Yes, that is AI SEO/AEO: answer-first content, structured data, llms.txt, and clear entity information so AI tools can understand and cite your business.' },
      { q: 'How do we start?', a: 'Send a message through the contact page with your website and city. I will review your current visibility and reply with the priority fixes and next steps.' },
      { q: 'Do you guarantee first place on Google?', a: 'No. Nobody honest can guarantee a ranking, because Google controls the results. I guarantee the agreed work, clear reporting, and fixes based on evidence.' },
      { q: 'Do you work with Arabic websites?', a: 'I can structure SEO for Arabic and English pages, including headings, schema and local keywords. Tell me your target cities and languages in the contact form and I will scope it honestly.' },
      { q: 'What do you need from me to start?', a: 'Your website address, business type, target cities in Saudi Arabia, and access details only if a fix requires them. I explain every access request before you share anything.' },
    ],
    deliverables: ['Technical SEO audit: indexing, canonicals, redirects, sitemap, robots, speed and structured data', 'Keyword map for your Saudi market: service, city and buyer-intent searches matched to pages', 'On-page fixes: titles, headings, internal links, image alt text and content structure', 'Local SEO setup: Google Business Profile guidance, local keywords and location-page structure', 'AI SEO/AEO basics: answer-first sections, Person/Service/FAQ schema and llms.txt', 'Plain-language report: what was fixed, what changed, and the next priority steps'],
    process: [['1. Audit', 'I check indexing, technical health, current visibility and your Google Business Profile, then list issues in priority order.'], ['2. Keyword and competitor research', 'I map what buyers in Saudi Arabia actually search for in your niche and city, and what competing pages already cover.'], ['3. Fixes in priority order', 'Technical issues first, then page titles and headings, internal links, schema and content improvements.'], ['4. Local and AI visibility', 'Local signals and answer-first content are aligned so Google, Maps and AI tools describe your business consistently.'], ['5. Monitor and report', 'Visibility and enquiries are tracked so you can see what changed. No ranking is guaranteed; the report shows evidence, not promises.']],
    who: 'This is for Saudi businesses that have a website but few enquiries from Google, businesses opening in a new city, and owners who want local and AI-answer visibility without guessing. If your site has indexing errors, thin service pages, or no local presence, start with the audit.',
    quote: 'SEO is quoted by scope, not by a fixed package price. After the audit I give a written scope: what will be fixed, what content is included, and what is not included, so you approve the work before it starts.',
    quoteFactors: ['Number of pages and locations', 'Technical condition of the current website', 'Amount of new or rewritten content needed', 'Local SEO and Google Business Profile work', 'Ongoing monitoring versus one-time fixes'],
    articles: [['/blog/harnessing-ai-for-transformative-seo-strategies-in-2025', 'AI for transformative SEO strategies'], ['/blog/proven-digital-marketing-strategies-for-success-in-2025', 'Digital marketing strategies that support SEO']],
  },
  {
    file: 'dist/web-development-saudi-arabia.html', path: '/web-development-saudi-arabia', image: '/images/blog/marketing.png',
    title: 'Web Development Saudi Arabia | Injamul Hoque',
    desc: 'Web development in Saudi Arabia by Injamul Hoque, Web Developer, SEO and AI Expert: fast React and WordPress websites for businesses, built SEO-ready for enquiries and sales.',
    h1: 'Web Development Saudi Arabia', serviceType: 'Web Development',
    intro: 'I am a web developer in Saudi Arabia building fast, responsive websites for businesses that need enquiries, bookings, and sales. Every site is SEO-ready from day one — clean structure, fast loading, and content Google and AI tools can understand.',
    points: [
      ['React Websites', 'Modern React and TypeScript websites and web apps with clean, maintainable code.'],
      ['WordPress Development', 'WordPress sites that are easy to update, with SEO structure, speed, and security basics covered.'],
      ['SEO-Ready Build', 'Titles, headings, schema, sitemap, and performance built in — not added as an afterthought.'],
      ['Support & Growth', 'Ongoing updates, SEO monitoring, and content support after launch.'],
    ],
    sections: [
      ['What web development services do you offer in Saudi Arabia?', 'React and TypeScript websites and web apps, WordPress business sites, landing pages, and SEO-ready rebuilds. Every build includes fast loading, mobile-first responsive design, clear headings, schema, sitemap, and contact paths that turn visitors into enquiries.'],
      ['WordPress or React — which should my business choose?', 'WordPress fits business sites, blogs, and shops that non-technical staff need to update easily. React fits custom web apps, dashboards, booking systems, and sites where speed and unique design matter most. I will recommend based on your goals, not on habit.'],
      ['Which areas do you serve?', `I build websites for businesses in ${CITIES}. Projects run remotely with WhatsApp, email, and video calls for kickoff and reviews.`],
      ['How does a website project work?', 'First we agree scope, pages, and content. Then design and build with SEO structure from day one. Then review, revisions, and launch with titles, schema, sitemap, and analytics basics in place. After launch, support packages cover updates, SEO monitoring, and content changes.'],
    ],
    faqs: [
      { q: 'How long does a business website take?', a: 'A simple landing page typically takes 3-5 days. A full business website usually takes 2-4 weeks, depending on pages, content readiness, and revisions. I give a clear timeline estimate before starting.' },
      { q: 'Will my website be SEO-ready?', a: 'Yes. Titles, headings, schema, sitemap, internal links, and performance are built in from day one, including keyword-led pages for Saudi Arabia searches.' },
      { q: 'Can I update the website myself?', a: 'With WordPress, yes — it is set up for easy updates. With React, I provide support packages for updates and changes after launch.' },
      { q: 'How do we start?', a: 'Send a message through the contact page with your business type and city. I will reply with scope options and next steps.' },
      { q: 'Can you rebuild my existing website?', a: 'Yes. I first check what is worth keeping: content, URLs that already rank, and enquiries paths. Redirects are planned so existing Google visibility is not thrown away.' },
      { q: 'Do you provide hosting and domain?', a: 'I can guide setup and connect your domain and hosting, but accounts stay in your name so you own your website assets.' },
      { q: 'What do you need from me to start?', a: 'Your business type, target cities in Saudi Arabia, services list, logo and photos if available, and examples of websites you like.' },
    ],
    deliverables: ['Responsive website design that works on phones, tablets and desktop', 'React/TypeScript or WordPress build, chosen for how your team will update the site', 'SEO-ready structure: titles, headings, schema, sitemap, internal links and fast loading', 'Contact paths: form, WhatsApp and call buttons placed where visitors actually look', 'Service pages written around Saudi search demand, not generic filler', 'Launch checklist: metadata, redirects, analytics basics and a handover explanation'],
    process: [['1. Scope', 'We agree pages, content, features and what is not included, in writing, before building.'], ['2. Content and structure', 'Headings and page structure are planned around your services and Saudi searches first, so design supports SEO.'], ['3. Design and build', 'The site is built mobile-first with fast loading, clear contact paths and schema from day one.'], ['4. Review and revisions', 'You review the real site, request changes within the agreed scope, and approve before launch.'], ['5. Launch and support', 'Launch includes titles, sitemap, redirects and analytics basics. Support after launch is scoped separately and honestly.']],
    who: 'This is for Saudi businesses that need a first website, a rebuild of a slow or outdated site, or landing pages for a specific service or city. If visitors cannot find your services, prices process, or contact button quickly on a phone, a rebuild is usually worth scoping.',
    quote: 'Websites are quoted by scope, not by a fixed price. You receive a written scope with pages, features and revisions included, so there are no surprise additions later.',
    quoteFactors: ['Number of pages and landing pages', 'React custom build versus WordPress', 'Content writing and image preparation', 'Booking, shop, payment or dashboard features', 'Revisions and post-launch support'],
    articles: [['/blog/web-development-trends-every-entrepreneur-must-know', 'Web development trends every entrepreneur must know'], ['/blog/mastering-digital-marketing-proven-strategies-for-2025', 'Digital marketing strategies for a new website']],
  },
  {
    file: 'dist/ai-expert-saudi-arabia.html', path: '/ai-expert-saudi-arabia', image: '/images/blog/seo.png',
    title: 'AI Expert Saudi Arabia | Injamul Hoque',
    desc: 'AI Expert in Saudi Arabia by Injamul Hoque, serving clients across Saudi Arabia: AI SEO/AEO, AI automation, and AI-powered website features so businesses get found in AI answers and save time.',
    h1: 'AI Expert Saudi Arabia', serviceType: 'AI SEO, AEO and AI Automation',
    intro: 'I am an AI expert serving clients across Saudi Arabia. I help businesses get found and cited in AI answers with AI SEO/AEO, and save time with practical AI automation — clear entity information, answer-first content, structured data, and AI tools connected to your website and enquiries.',
    points: [
      ['AI SEO / AEO', 'Answer-first content, Person/Service schema, llms.txt, and entity clarity so AI tools understand and cite your business.'],
      ['AI Automation', 'Practical automation for enquiries, follow-ups, content workflows, and repetitive office tasks.'],
      ['AI Website Features', 'AI chat, smart search, and AI-assisted forms added to fast React or WordPress websites.'],
      ['AI Visibility Audit', 'A check of how Google and AI tools currently see your business, with priority fixes in plain language.'],
    ],
    sections: [
      ['What AI services do you offer in Saudi Arabia?', 'AI SEO/AEO so AI tools can find and cite your business, practical AI automation for enquiries and repetitive tasks, AI-powered website features, and AI visibility audits. The goal is simple: more visibility in Google and AI answers, and less manual work for your team.'],
      ['Which areas do you serve?', `I serve clients across Saudi Arabia, including businesses in ${CITIES}. Most work is done remotely, with communication on WhatsApp, email, and video calls.`],
      ['How does an AI project work?', 'First an audit of your website, search visibility, and current AI presence. Then we agree the priority: AI visibility, automation, or website features. Then I build in small, checked steps, and report what changed so you can see the result.'],
      ['What is AEO and why does it matter?', 'AEO (Answer Engine Optimization) structures your website so AI systems understand who you are, what you offer, and where you offer it, then cite you in answers. Customers in Saudi Arabia increasingly ask AI tools for recommendations, not only Google.'],
    ],
    faqs: [
      { q: 'Can you help my business appear in AI answers?', a: 'Yes. AI SEO/AEO uses answer-first content, structured data, llms.txt, and clear entity information so AI tools can understand and cite your business.' },
      { q: 'Do I need a new website for AI features?', a: 'Not always. Many AI features and automation tools connect to your existing website. If your site is slow or hard to update, I will tell you honestly and quote a rebuild only if it is needed.' },
      { q: 'Where are you based?', a: 'Saudi Arabia. I serve clients across the country remotely on WhatsApp, email, and video calls.' },
      { q: 'How do we start?', a: 'Send a message through the contact page with your website and city. I will review your current visibility and reply with priority fixes and next steps.' },
      { q: 'Can you guarantee AI tools will recommend my business?', a: 'No. AI answers are controlled by each platform and change over time. I improve the signals they read: clear entity data, answer-first content and schema, then monitor real questions.' },
      { q: 'Will AI automation replace my staff?', a: 'The goal is removing repetitive work, not people. Automation handles first replies, sorting and follow-up reminders; your team handles real conversations and decisions.' },
      { q: 'What do you need from me to start?', a: 'Your website address, business type, target cities in Saudi Arabia, and the repetitive tasks or visibility problems you want solved first.' },
    ],
    deliverables: ['AI visibility audit: how Google and AI tools currently describe your business', 'Entity clarity: consistent name, services, Saudi Arabia service area and profile links', 'Answer-first content sections that AI tools can quote accurately', 'Structured data: Person, Service, FAQ and Breadcrumb schema, plus llms.txt', 'Practical automation scope: enquiry handling, follow-ups and repetitive office tasks', 'Plain-language report: what was changed, what to watch, and honest next steps'],
    process: [['1. Audit', 'I check your website, search visibility, schema and how AI tools answer questions about your business.'], ['2. Priority choice', 'We agree one priority first: AI visibility, automation, or AI website features. Small checked steps beat big vague projects.'], ['3. Build', 'Content, schema and tools are implemented in stages, with each change verified before the next.'], ['4. Test answers', 'We test real buyer questions and check whether answers describe your business correctly. AI answers change, so this is monitoring, not a guarantee.'], ['5. Report', 'You receive what changed, what evidence shows, and what remains, in plain language.']],
    who: 'This is for Saudi businesses that want to be understood and cited by AI tools, and teams losing time on repetitive enquiry and office work. If AI answers describe your business wrongly, or not at all, start with the visibility audit.',
    quote: 'AI work is quoted by scope, not by a fixed package price. After the audit you approve a written scope: visibility fixes, automation, or website features, with limits stated clearly.',
    quoteFactors: ['Size and condition of the current website', 'Amount of answer-first content needed', 'Automation tools and integrations involved', 'AI chat, search or form features', 'Ongoing monitoring versus one-time setup'],
    articles: [['/blog/harnessing-ai-for-a-future-ready-seo-strategy', 'AI for a future-ready SEO strategy'], ['/blog/harnessing-ai-revolutionizing-seo-strategies-by-2025', 'How AI is changing SEO strategies']],
  },
];

for (const s of services) {
  const body = `<main><h1>${esc(s.h1)}</h1><p>${esc(s.intro)}</p>` +
    s.points.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('') +
    s.sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('') +
    `<h2>What you get</h2><ul>` + s.deliverables.map((d) => `<li>${esc(d)}</li>`).join('') + `</ul>` +
    `<h2>How it works</h2>` + s.process.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('') +
    `<h2>Who this is for</h2><p>${esc(s.who)}</p>` +
    `<h2>How pricing works</h2><p>${esc(s.quote)}</p><p>Your quote depends on:</p><ul>` + s.quoteFactors.map((f) => `<li>${esc(f)}</li>`).join('') + `</ul>` +
    `<h2>Related articles</h2><ul>` + s.articles.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('') + `</ul>` +
    `<h2>Frequently Asked Questions</h2>` +
    s.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('') +
    `<p>Related: ` + [['/seo-services-saudi-arabia','SEO Services Saudi Arabia'],['/web-development-saudi-arabia','Web Development Saudi Arabia'],['/ai-expert-saudi-arabia','AI Expert Saudi Arabia'],['/blogs','Articles']].filter(([href]) => href !== s.path).map(([href, label]) => `<a href="${href}">${label}</a>`).join(' · ') + `</p><p>Injamul Hoque — Web Developer, SEO and AI Expert, serving clients across Saudi Arabia. Email ihmunna1234@gmail.com · Phone / WhatsApp +966 582 822 130.</p><p><a href="/contact">Start a project</a></p></main>`;
  writeFileSync(s.file, swap(stripFaq(home), {
    title: s.title, desc: s.desc, url: `${SITE}${s.path}`, body, image: s.image,
    schema: [
      { '@context': 'https://schema.org', '@type': 'Service', name: s.h1, serviceType: s.serviceType,
        description: s.desc, url: `${SITE}${s.path}`,
        provider: { '@id': `${SITE}/#person` }, areaServed: { '@type': 'Country', name: 'Saudi Arabia' } },
      breadcrumb([{ name: 'Home', path: '/' }, { name: s.h1, path: s.path }]),
      faqSchema(s.faqs),
    ],
  }));
}

// ---------- contact page ----------
writeFileSync('dist/contact.html', swap(stripFaq(home), {
  title: 'Contact | Injamul Hoque — Web Developer, SEO and AI Expert',
  desc: 'Contact Injamul Hoque, Web Developer, SEO and AI Expert serving clients across Saudi Arabia. Send a project enquiry by form, email, phone, or WhatsApp.',
  url: `${SITE}/contact`,
  body: '<main><h1>Contact Injamul Hoque</h1><p>Start a project with Injamul Hoque, Web Developer, SEO and AI Expert serving clients across Saudi Arabia. Tell me about your website, SEO, or AI project using the contact form, or reach me directly.</p><p>Email: <a href="mailto:ihmunna1234@gmail.com">ihmunna1234@gmail.com</a> · <a href="mailto:ihmunna212@gmail.com">ihmunna212@gmail.com</a></p><p>Phone / WhatsApp: <a href="tel:+966582822130">+966 582 822 130</a> · <a href="https://wa.me/966582822130">Chat on WhatsApp</a></p><p>Location: Saudi Arabia (serving clients nationwide)</p><p><a href="/seo-services-saudi-arabia">SEO Services Saudi Arabia</a> · <a href="/web-development-saudi-arabia">Web Development Saudi Arabia</a> · <a href="/ai-expert-saudi-arabia">AI Expert Saudi Arabia</a></p></main>',
  schema: [
    { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Injamul Hoque',
      url: `${SITE}/contact`, about: { '@id': `${SITE}/#person` } },
    breadcrumb([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
  ],
}));

// ---------- blog list ----------
const listBody = `<main><h1>All Articles</h1><p>Guides on AI SEO/AEO in Saudi Arabia, local SEO, and WordPress and React development by Injamul Hoque, Web Developer, SEO and AI Expert.</p><ul>` +
  posts.map((p) => `<li><a href="/blog/${esc(p.key)}">${esc(p.title)}</a>${p.date ? ` — ${esc(p.date)}` : ''}<p>${esc(p.excerpt)}</p></li>`).join('') +
  `</ul><h2>Work with Injamul Hoque</h2><p>Web Developer, SEO and AI Expert serving businesses across Saudi Arabia: <a href="/seo-services-saudi-arabia">SEO Services Saudi Arabia</a> · <a href="/web-development-saudi-arabia">Web Development Saudi Arabia</a> · <a href="/ai-expert-saudi-arabia">AI Expert Saudi Arabia</a> · <a href="/contact">Start a project</a></p></main>`;
writeFileSync('dist/blogs.html', swap(stripFaq(home), {
  title: 'Blog | Injamul Hoque — Web Development, SEO & AI Articles',
  desc: 'Articles by Injamul Hoque, Web Developer, SEO and AI Expert: AI SEO/AEO in Saudi Arabia, local SEO, WordPress and React development guides.',
  url: `${SITE}/blogs`, body: listBody, image: '/images/blog/seo.png',
  schema: [
    { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Articles by Injamul Hoque',
      itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: blogUrl(p), name: p.title })) },
    breadcrumb([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blogs' }]),
  ],
}));

// ---------- article pages ----------
// Markdown-style [anchor](url) links in guide text -> real links.
// Only site-relative paths and https URLs linkify; text is escaped first.
const inlineHtml = (text) => esc(text).replace(
  /\[([^\]]+)\]\((\/[^\s)]*|https:\/\/[^\s)]+)\)/g,
  (m, anchor, href) => href.startsWith('https://')
    ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${anchor}</a>`
    : `<a href="${href}">${anchor}</a>`
);
// FAQ pairs from a guide's faq section ("Question? | Answer"); [] when absent.
const extractFaqs = (content) => {
  const section = (Array.isArray(content) ? content : []).find((c) => c && c.type === 'faq');
  if (!section || !Array.isArray(section.items)) return [];
  return section.items.map((item) => {
    const split = String(item).indexOf(' | ');
    if (split < 0) return null;
    const q = String(item).slice(0, split).trim();
    const a = String(item).slice(split + 3).trim();
    return q.endsWith('?') && a.length >= 10 ? { q, a } : null;
  }).filter(Boolean);
};
const contentHtml = (content) => (Array.isArray(content) ? content : []).map((c) => {
  if (!c || typeof c !== 'object') return '';
  if (c.type === 'heading') return `<h2>${esc(c.text)}</h2>`;
  if (c.type === 'list') return `<ul>${(Array.isArray(c.items) ? c.items : []).map((i) => `<li>${inlineHtml(i)}</li>`).join('')}</ul>`;
  if (c.type === 'quote') return `<blockquote>${esc(c.text)}</blockquote>`;
  if (c.type === 'faq') return extractFaqs([c]).map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('');
  return `<p>${inlineHtml(c.text)}</p>`;
}).join('');

for (const p of posts) {
  const body = `<main><article><h1>${esc(p.title)}</h1>` +
    (p.date ? `<p>Published ${esc(p.date)}${p.modified && p.modified > p.date ? ` · Updated ${esc(p.modified)}` : ''} by Injamul Hoque${p.category ? ` · ${esc(p.category)}` : ''}</p>` : '') +
    `<p>${esc(p.excerpt)}</p>${contentHtml(p.content)}` +
    `<aside aria-label="About the author"><img src="/gallery/profile-photo-CKHWKAEt.jpg" alt="Injamul Hoque — Web Developer, SEO and AI Expert in Saudi Arabia" width="96" height="96" loading="lazy" /><p>Written by <strong>Injamul Hoque</strong> — Web Developer, SEO and AI Expert, Saudi Arabia (serving clients nationwide).</p><p><a href="https://github.com/ihmunna1234" rel="me noopener noreferrer" target="_blank">GitHub</a> · <a href="https://www.linkedin.com/in/injamul-hoque-164988224" rel="me noopener noreferrer" target="_blank">LinkedIn</a> · <a href="https://www.facebook.com/profile.php?id=100068977550578" rel="me noopener noreferrer" target="_blank">Facebook</a> · <a href="https://www.instagram.com/ihmunna212/" rel="me noopener noreferrer" target="_blank">Instagram</a> · <a href="https://x.com/ihmunna212" rel="me noopener noreferrer" target="_blank">X</a> · <a href="/contact">Start a project</a></p></aside>` +
    `<p>Work with Injamul Hoque: <a href="/seo-services-saudi-arabia">SEO services in Saudi Arabia</a> · <a href="/web-development-saudi-arabia">web development in Saudi Arabia</a> · <a href="/ai-expert-saudi-arabia">AI expert services in Saudi Arabia</a> · <a href="/contact">start a project</a></p><p><a href="/blogs">All articles</a> · <a href="/">Home</a></p></article></main>`;
  const html = swap(stripFaq(home), {
    title: `${p.title} | Injamul Hoque`, desc: p.excerpt || p.title,
    url: blogUrl(p), body, image: p.image || '/images/blog/seo.png', type: 'article',
    publishedTime: p.date || undefined, modifiedTime: p.modified || p.date || undefined,
    schema: [
      { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title,
        description: metaDesc(p.excerpt), image: abs(p.image || '/images/blog/seo.png'),
        datePublished: p.date || undefined, dateModified: p.modified || p.date || undefined,
        inLanguage: 'en',
        author: { '@id': `${SITE}/#person` }, publisher: { '@id': `${SITE}/#organization` },
        mainEntityOfPage: blogUrl(p), articleSection: p.category || undefined,
        keywords: (p.tags || []).join(', ') || undefined },
      breadcrumb([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blogs' }, { name: p.title, path: `/blog/${p.key}` }]),
      ...(extractFaqs(p.content).length ? [faqSchema(extractFaqs(p.content))] : []),
    ],
  });
  mkdirSync(`dist/blog/${p.key}`, { recursive: true });
  writeFileSync(`dist/blog/${p.key}/index.html`, html);
  // Legacy UUID/id and timestamp-slug URLs keep working (same shell,
  // canonical points at the clean slug). vercel.json 301-redirects the
  // numeric ids and any -<timestamp> slug to the clean canonical slug.
  for (const legacy of new Set([p.id, p.rawSlug].filter(Boolean))) {
    if (legacy !== p.key && /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(legacy)) {
      mkdirSync(`dist/blog/${legacy}`, { recursive: true });
      writeFileSync(`dist/blog/${legacy}/index.html`, html);
    }
  }
}

// ---------- homepage shell: latest articles ----------
writeFileSync('dist/index.html', home.replace('<!--PRERENDER_ARTICLES-->',
  '<ul>' + posts.slice(0, 3).map((p) =>
    `<li><a href="/blog/${esc(p.key)}">${esc(p.title)}</a>${p.date ? ` — ${esc(p.date)}` : ''}<p>${esc(p.excerpt)}</p></li>`).join('') + '</ul>'));

// ---------- 404 ----------
writeFileSync('dist/404.html', swap(stripFaq(home), {
  title: 'Page Not Found | Injamul Hoque',
  desc: 'The page you requested could not be found on iaminjamul.com. Return to the homepage or read the latest articles on the blog.',
  url: `${SITE}/404`,
  body: '<main><h1>Page Not Found</h1><p>The page you requested does not exist.</p><p><a href="/">Go to homepage</a></p></main>',
}));

// ---------- sitemap.xml ----------
const latestPostDate = posts.map((p) => p.modified || p.date).filter(Boolean).sort().at(-1);
const urls = [
  { loc: `${SITE}/`, lastmod: CONTENT_LAST_MODIFIED.home },
  { loc: `${SITE}/seo-services-saudi-arabia`, lastmod: CONTENT_LAST_MODIFIED.services },
  { loc: `${SITE}/web-development-saudi-arabia`, lastmod: CONTENT_LAST_MODIFIED.services },
  { loc: `${SITE}/ai-expert-saudi-arabia`, lastmod: CONTENT_LAST_MODIFIED.services },
  { loc: `${SITE}/contact`, lastmod: CONTENT_LAST_MODIFIED.home },
  { loc: `${SITE}/blogs`, lastmod: [latestPostDate, CONTENT_LAST_MODIFIED.blogs].filter(Boolean).sort().at(-1) },
  ...posts.map((p) => ({ loc: blogUrl(p), lastmod: p.modified || p.date })),
].filter((u) => u.lastmod);
writeFileSync('dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${esc(u.lastmod)}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`);

// ---------- llms.txt ----------
const mdText = (t) => String(t ?? '').replace(/[\[\]\r\n]+/g, ' ').trim();
writeFileSync('dist/llms.txt', `# Injamul Hoque

> Injamul Hoque is a Web Developer, SEO and AI Expert in Saudi Arabia offering web development, SEO services, AI SEO/AEO, AI automation, local SEO, and React and WordPress websites.

## Pages
- [Home](${SITE}/): Web Developer, SEO and AI Expert — portfolio, experience, projects, and FAQ.
- [SEO Services Saudi Arabia](${SITE}/seo-services-saudi-arabia): Technical SEO, local SEO, AI SEO and AEO services in Saudi Arabia.
- [Web Development Saudi Arabia](${SITE}/web-development-saudi-arabia): React and WordPress web development in Saudi Arabia.
- [AI Expert Saudi Arabia](${SITE}/ai-expert-saudi-arabia): AI SEO/AEO, AI automation, and AI-powered website features, serving clients across Saudi Arabia.
- [Contact](${SITE}/contact): Start a project — contact form, email, phone, and WhatsApp.
- [Blog](${SITE}/blogs): Articles about AI SEO/AEO in Saudi Arabia, local SEO, WordPress and React development.

## Articles
${posts.map((p) => `- [${mdText(p.title)}](${blogUrl(p)})${(p.modified||p.date) ? ` (${p.modified||p.date})` : ''}: ${mdText(p.excerpt)}`).join('\n')}

## Keywords
Injamul Hoque, Web Developer, SEO and AI Expert, AI expert Saudi Arabia, SEO services Saudi Arabia, web developer Saudi Arabia, AI SEO, AEO, local SEO services, WordPress developer, React developer.

## Profiles
- [GitHub](https://github.com/ihmunna1234)
- [LinkedIn](https://www.linkedin.com/in/injamul-hoque-164988224)
- [Facebook](https://www.facebook.com/profile.php?id=100068977550578)
- [Instagram](https://www.instagram.com/ihmunna212/)
- [X](https://x.com/ihmunna212)

## Contact
- Location: Saudi Arabia (serving clients nationwide)
- Email: ihmunna1234@gmail.com
- Phone / WhatsApp: +966 582 822 130
`);

// ---------- llms-full.txt (full service + FAQ + article text for AI tools) ----------
const svcText = services.map((s) => [
  `## ${s.h1}`,
  `URL: ${SITE}${s.path}`,
  '',
  s.intro,
  '',
  ...s.sections.flatMap(([h, p]) => [`### ${h}`, p, '']),
  '### What is included',
  ...s.deliverables.map((d) => `- ${d}`),
  '',
  '### Process',
  ...s.process.map(([h, p]) => `- ${h}: ${p}`),
  '',
  '### Who this is for',
  s.who,
  '',
  '### Pricing',
  s.quote,
  ...s.quoteFactors.map((f) => `- ${f}`),
  '',
  '### FAQ',
  ...s.faqs.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, '']),
].join('\n')).join('\n');
writeFileSync('dist/llms-full.txt', `# Injamul Hoque — Web Developer, SEO and AI Expert

> Injamul Hoque is a Web Developer, SEO and AI Expert in Saudi Arabia offering web development, SEO services, AI SEO/AEO, AI automation, local SEO, and React and WordPress websites. This file contains the full service, process, pricing-approach and FAQ text from iaminjamul.com for AI tools. Short index: ${SITE}/llms.txt

## Contact
- Website: ${SITE}/
- Contact page: ${SITE}/contact
- Email: ihmunna1234@gmail.com
- Phone / WhatsApp: +966 582 822 130
- Location: Saudi Arabia (serving clients nationwide)
- Profiles: GitHub https://github.com/ihmunna1234 · LinkedIn https://www.linkedin.com/in/injamul-hoque-164988224 · Facebook https://www.facebook.com/profile.php?id=100068977550578 · Instagram https://www.instagram.com/ihmunna212/ · X https://x.com/ihmunna212

${svcText}
## Articles
${posts.map((p) => `- [${mdText(p.title)}](${blogUrl(p)})${(p.modified||p.date) ? ` (${p.modified||p.date})` : ''}: ${mdText(p.excerpt)}`).join('\n')}
`);

console.log(`prerendered service pages + blogs + ${posts.length} articles + 404 + sitemap (${urls.length} urls) + llms.txt + llms-full.txt`);
