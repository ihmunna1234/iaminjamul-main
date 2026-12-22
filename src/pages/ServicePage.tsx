import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { setPageMeta, injectSchema, breadcrumbSchema, faqSchema } from '@/lib/seo';

export type ServiceKind = 'seo' | 'web' | 'ai';

const CITIES = 'Riyadh, Jeddah, Makkah, Madinah, Dammam, Khobar, and businesses across Saudi Arabia';

const content = {
  seo: {
    path: '/seo-services-saudi-arabia',
    image: '/images/blog/seo.png',
    title: 'SEO Services Saudi Arabia | Injamul Hoque',
    desc: 'SEO services in Saudi Arabia by Injamul Hoque, Web Developer, SEO and AI Expert: technical SEO, local SEO, AI SEO and AEO to grow Google visibility and enquiries.',
    h1: 'SEO Services Saudi Arabia',
    intro:
      'I help businesses in Saudi Arabia get found on Google and in AI answers. My SEO services in Saudi Arabia combine technical fixes, keyword-led content, local SEO, and AI SEO/AEO — practical work, measured by visibility and enquiries, not vanity reports.',
    points: [
      ['Technical SEO', 'Site speed, indexing, canonicals, structured data, and crawl fixes so Google can read your site properly.'],
      ['Local SEO Saudi Arabia', 'Google Business Profile, location pages, and local keywords so nearby customers find you first.'],
      ['AI SEO / AEO', 'Answer-first content, schema, and llms.txt so AI tools can understand and cite your business.'],
      ['Content & Keywords', 'Keyword research for Saudi Arabia search demand, then pages and articles built around what buyers actually search.'],
    ],
    sections: [
      { h: 'What SEO services do you offer in Saudi Arabia?', p: 'Technical SEO, local SEO, keyword-led content, and AI SEO/AEO. That covers crawl and indexing fixes, Google Business Profile and local keywords, service and location pages built around real Saudi search demand, and answer-first content with structured data so AI tools can cite your business.' },
      { h: 'Which areas do you serve?', p: `I work with businesses in ${CITIES}. Most work is done remotely, with communication on WhatsApp, email, and video calls.` },
      { h: 'How does the SEO process work?', p: 'First an audit of technical health, indexing, and current visibility. Then keyword and competitor research for your Saudi market. Then fixes in priority order: technical issues, page titles and headings, internal links, schema, and content. Finally, monitoring and reporting on visibility and enquiries so you can see what changed.' },
      { h: 'What is AI SEO / AEO and why does it matter?', p: 'AEO (Answer Engine Optimization) structures your website so AI systems understand who you are, what you offer, and where you offer it, then cite you in answers. Clear headings, direct answers, Person/Service schema, and an llms.txt file all help. Customers in Saudi Arabia increasingly ask AI tools for recommendations, not only Google.' },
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
    deliverables: [
      'Technical SEO audit: indexing, canonicals, redirects, sitemap, robots, speed and structured data',
      'Keyword map for your Saudi market: service, city and buyer-intent searches matched to pages',
      'On-page fixes: titles, headings, internal links, image alt text and content structure',
      'Local SEO setup: Google Business Profile guidance, local keywords and location-page structure',
      'AI SEO/AEO basics: answer-first sections, Person/Service/FAQ schema and llms.txt',
      'Plain-language report: what was fixed, what changed, and the next priority steps',
    ],
    process: [
      ['1. Audit', 'I check indexing, technical health, current visibility and your Google Business Profile, then list issues in priority order.'],
      ['2. Keyword and competitor research', 'I map what buyers in Saudi Arabia actually search for in your niche and city, and what competing pages already cover.'],
      ['3. Fixes in priority order', 'Technical issues first, then page titles and headings, internal links, schema and content improvements.'],
      ['4. Local and AI visibility', 'Local signals and answer-first content are aligned so Google, Maps and AI tools describe your business consistently.'],
      ['5. Monitor and report', 'Visibility and enquiries are tracked so you can see what changed. No ranking is guaranteed; the report shows evidence, not promises.'],
    ],
    who: 'This is for Saudi businesses that have a website but few enquiries from Google, businesses opening in a new city, and owners who want local and AI-answer visibility without guessing. If your site has indexing errors, thin service pages, or no local presence, start with the audit.',
    quote: 'SEO is quoted by scope, not by a fixed package price. After the audit I give a written scope: what will be fixed, what content is included, and what is not included, so you approve the work before it starts.',
    quoteFactors: [
      'Number of pages and locations',
      'Technical condition of the current website',
      'Amount of new or rewritten content needed',
      'Local SEO and Google Business Profile work',
      'Ongoing monitoring versus one-time fixes',
    ],
    articles: [
      ['/blog/harnessing-ai-for-transformative-seo-strategies-in-2025-1783610219964', 'AI for transformative SEO strategies'],
      ['/blog/proven-digital-marketing-strategies-for-success-in-2025-1783610241072', 'Digital marketing strategies that support SEO'],
    ],
    serviceName: 'SEO Services Saudi Arabia',
    serviceType: 'Search Engine Optimization',
  },
  web: {
    path: '/web-development-saudi-arabia',
    image: '/images/blog/marketing.png',
    title: 'Web Development Saudi Arabia | Injamul Hoque',
    desc: 'Web development in Saudi Arabia by Injamul Hoque, Web Developer, SEO and AI Expert: fast React and WordPress websites for businesses, built SEO-ready for enquiries and sales.',
    h1: 'Web Development Saudi Arabia',
    intro:
      'I am a web developer in Saudi Arabia building fast, responsive websites for businesses that need enquiries, bookings, and sales. Every site is SEO-ready from day one — clean structure, fast loading, and content Google and AI tools can understand.',
    points: [
      ['React Websites', 'Modern React and TypeScript websites and web apps with clean, maintainable code.'],
      ['WordPress Development', 'WordPress sites that are easy to update, with SEO structure, speed, and security basics covered.'],
      ['SEO-Ready Build', 'Titles, headings, schema, sitemap, and performance built in — not added as an afterthought.'],
      ['Support & Growth', 'Ongoing updates, SEO monitoring, and content support after launch.'],
    ],
    sections: [
      { h: 'What web development services do you offer in Saudi Arabia?', p: 'React and TypeScript websites and web apps, WordPress business sites, landing pages, and SEO-ready rebuilds. Every build includes fast loading, mobile-first responsive design, clear headings, schema, sitemap, and contact paths that turn visitors into enquiries.' },
      { h: 'WordPress or React — which should my business choose?', p: 'WordPress fits business sites, blogs, and shops that non-technical staff need to update easily. React fits custom web apps, dashboards, booking systems, and sites where speed and unique design matter most. I will recommend based on your goals, not on habit.' },
      { h: 'Which areas do you serve?', p: `I build websites for businesses in ${CITIES}. Projects run remotely with WhatsApp, email, and video calls for kickoff and reviews.` },
      { h: 'How does a website project work?', p: 'First we agree scope, pages, and content. Then design and build with SEO structure from day one. Then review, revisions, and launch with titles, schema, sitemap, and analytics basics in place. After launch, support packages cover updates, SEO monitoring, and content changes.' },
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
    deliverables: [
      'Responsive website design that works on phones, tablets and desktop',
      'React/TypeScript or WordPress build, chosen for how your team will update the site',
      'SEO-ready structure: titles, headings, schema, sitemap, internal links and fast loading',
      'Contact paths: form, WhatsApp and call buttons placed where visitors actually look',
      'Service pages written around Saudi search demand, not generic filler',
      'Launch checklist: metadata, redirects, analytics basics and a handover explanation',
    ],
    process: [
      ['1. Scope', 'We agree pages, content, features and what is not included, in writing, before building.'],
      ['2. Content and structure', 'Headings and page structure are planned around your services and Saudi searches first, so design supports SEO.'],
      ['3. Design and build', 'The site is built mobile-first with fast loading, clear contact paths and schema from day one.'],
      ['4. Review and revisions', 'You review the real site, request changes within the agreed scope, and approve before launch.'],
      ['5. Launch and support', 'Launch includes titles, sitemap, redirects and analytics basics. Support after launch is scoped separately and honestly.'],
    ],
    who: 'This is for Saudi businesses that need a first website, a rebuild of a slow or outdated site, or landing pages for a specific service or city. If visitors cannot find your services, prices process, or contact button quickly on a phone, a rebuild is usually worth scoping.',
    quote: 'Websites are quoted by scope, not by a fixed price. You receive a written scope with pages, features and revisions included, so there are no surprise additions later.',
    quoteFactors: [
      'Number of pages and landing pages',
      'React custom build versus WordPress',
      'Content writing and image preparation',
      'Booking, shop, payment or dashboard features',
      'Revisions and post-launch support',
    ],
    articles: [
      ['/blog/web-development-trends-every-entrepreneur-must-know-1783505574471', 'Web development trends every entrepreneur must know'],
      ['/blog/mastering-digital-marketing-proven-strategies-for-2025-1783594276153', 'Digital marketing strategies for a new website'],
    ],
    serviceName: 'Web Development Saudi Arabia',
    serviceType: 'Web Development',
  },
  ai: {
    path: '/ai-expert-saudi-arabia',
    image: '/images/blog/seo.png',
    title: 'AI Expert Saudi Arabia | Injamul Hoque',
    desc: 'AI Expert in Saudi Arabia by Injamul Hoque, serving clients across Saudi Arabia: AI SEO/AEO, AI automation, and AI-powered website features so businesses get found in AI answers and save time.',
    h1: 'AI Expert Saudi Arabia',
    intro:
      'I am an AI expert serving clients across Saudi Arabia. I help businesses get found and cited in AI answers with AI SEO/AEO, and save time with practical AI automation — clear entity information, answer-first content, structured data, and AI tools connected to your website and enquiries.',
    points: [
      ['AI SEO / AEO', 'Answer-first content, Person/Service schema, llms.txt, and entity clarity so AI tools understand and cite your business.'],
      ['AI Automation', 'Practical automation for enquiries, follow-ups, content workflows, and repetitive office tasks.'],
      ['AI Website Features', 'AI chat, smart search, and AI-assisted forms added to fast React or WordPress websites.'],
      ['AI Visibility Audit', 'A check of how Google and AI tools currently see your business, with priority fixes in plain language.'],
    ],
    sections: [
      { h: 'What AI services do you offer in Saudi Arabia?', p: 'AI SEO/AEO so AI tools can find and cite your business, practical AI automation for enquiries and repetitive tasks, AI-powered website features, and AI visibility audits. The goal is simple: more visibility in Google and AI answers, and less manual work for your team.' },
      { h: 'Which areas do you serve?', p: `I serve clients across Saudi Arabia, including businesses in ${CITIES}. Most work is done remotely, with communication on WhatsApp, email, and video calls.` },
      { h: 'How does an AI project work?', p: 'First an audit of your website, search visibility, and current AI presence. Then we agree the priority: AI visibility, automation, or website features. Then I build in small, checked steps, and report what changed so you can see the result.' },
      { h: 'What is AEO and why does it matter?', p: 'AEO (Answer Engine Optimization) structures your website so AI systems understand who you are, what you offer, and where you offer it, then cite you in answers. Customers in Saudi Arabia increasingly ask AI tools for recommendations, not only Google.' },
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
    deliverables: [
      'AI visibility audit: how Google and AI tools currently describe your business',
      'Entity clarity: consistent name, services, Saudi Arabia service area and profile links',
      'Answer-first content sections that AI tools can quote accurately',
      'Structured data: Person, Service, FAQ and Breadcrumb schema, plus llms.txt',
      'Practical automation scope: enquiry handling, follow-ups and repetitive office tasks',
      'Plain-language report: what was changed, what to watch, and honest next steps',
    ],
    process: [
      ['1. Audit', 'I check your website, search visibility, schema and how AI tools answer questions about your business.'],
      ['2. Priority choice', 'We agree one priority first: AI visibility, automation, or AI website features. Small checked steps beat big vague projects.'],
      ['3. Build', 'Content, schema and tools are implemented in stages, with each change verified before the next.'],
      ['4. Test answers', 'We test real buyer questions and check whether answers describe your business correctly. AI answers change, so this is monitoring, not a guarantee.'],
      ['5. Report', 'You receive what changed, what evidence shows, and what remains, in plain language.'],
    ],
    who: 'This is for Saudi businesses that want to be understood and cited by AI tools, and teams losing time on repetitive enquiry and office work. If AI answers describe your business wrongly, or not at all, start with the visibility audit.',
    quote: 'AI work is quoted by scope, not by a fixed package price. After the audit you approve a written scope: visibility fixes, automation, or website features, with limits stated clearly.',
    quoteFactors: [
      'Size and condition of the current website',
      'Amount of answer-first content needed',
      'Automation tools and integrations involved',
      'AI chat, search or form features',
      'Ongoing monitoring versus one-time setup',
    ],
    articles: [
      ['/blog/harnessing-ai-for-a-future-ready-seo-strategy-1783594252279', 'AI for a future-ready SEO strategy'],
      ['/blog/harnessing-ai-revolutionizing-seo-strategies-by-2025-1783505564943', 'How AI is changing SEO strategies'],
    ],
    serviceName: 'AI Expert Saudi Arabia',
    serviceType: 'AI SEO, AEO and AI Automation',
  },
} as const;

export default function ServicePage({ kind }: { kind: ServiceKind }) {
  const c = content[kind];
  useEffect(() => {
    setPageMeta({ title: c.title, desc: c.desc, path: c.path, image: c.image });
    const cleanups = [
      injectSchema('service-schema', {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: c.serviceName,
        serviceType: c.serviceType,
        description: c.desc,
        url: `https://www.iaminjamul.com${c.path}`,
        provider: { '@id': 'https://www.iaminjamul.com/#person' },
        areaServed: { '@type': 'Country', name: 'Saudi Arabia' },
      }),
      injectSchema('breadcrumb-schema', breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: c.h1, path: c.path },
      ])),
      injectSchema('service-faq-schema', faqSchema([...c.faqs])),
    ];
    return () => cleanups.forEach((fn) => fn());
  }, [c]);

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#121212]">
      <Navbar />
      <main className="container-narrow pt-32 pb-20">
        <p className="text-[#C93A1E] text-sm font-bold uppercase tracking-wider mb-3 font-sans">Injamul Hoque — Saudi Arabia</p>
        <h1 className="text-4xl md:text-6xl font-bold font-serif leading-tight mb-6">{c.h1}</h1>
        <p className="text-[#666666] text-base md:text-lg leading-relaxed max-w-3xl mb-12 font-sans">{c.intro}</p>
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {c.points.map(([h, p]) => (
            <article key={h} className="bg-white border border-black/5 rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold mb-3 font-sans">{h}</h2>
              <p className="text-[#666666] leading-relaxed font-sans">{p}</p>
            </article>
          ))}
        </div>
        <div className="max-w-3xl space-y-10 mb-12">
          {c.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-2xl font-bold mb-3 font-sans">{s.h}</h2>
              <p className="text-[#666666] leading-relaxed font-sans">{s.p}</p>
            </section>
          ))}
        </div>
        <section className="max-w-3xl mb-12">
          <h2 className="text-2xl font-bold mb-4 font-sans">What you get</h2>
          <ul className="list-disc pl-6 space-y-2 text-[#666666] leading-relaxed font-sans">
            {c.deliverables.map((d) => (<li key={d}>{d}</li>))}
          </ul>
        </section>
        <section className="max-w-3xl mb-12">
          <h2 className="text-2xl font-bold mb-4 font-sans">How it works</h2>
          <div className="space-y-5">
            {c.process.map(([h, p]) => (
              <div key={h}><h3 className="font-bold mb-1 font-sans">{h}</h3><p className="text-[#666666] leading-relaxed font-sans">{p}</p></div>
            ))}
          </div>
        </section>
        <section className="max-w-3xl mb-12">
          <h2 className="text-2xl font-bold mb-3 font-sans">Who this is for</h2>
          <p className="text-[#666666] leading-relaxed font-sans">{c.who}</p>
        </section>
        <section className="max-w-3xl mb-12">
          <h2 className="text-2xl font-bold mb-3 font-sans">How pricing works</h2>
          <p className="text-[#666666] leading-relaxed font-sans mb-3">{c.quote}</p>
          <p className="font-bold font-sans mb-2">Your quote depends on:</p>
          <ul className="list-disc pl-6 space-y-1 text-[#666666] leading-relaxed font-sans">
            {c.quoteFactors.map((f) => (<li key={f}>{f}</li>))}
          </ul>
        </section>
        <section className="max-w-3xl mb-12">
          <h2 className="text-2xl font-bold mb-4 font-sans">Related articles</h2>
          <ul className="space-y-2 font-sans">
            {c.articles.map(([href, label]) => (
              <li key={href}><a href={href} className="text-[#C93A1E] font-semibold hover:underline">{label}</a></li>
            ))}
          </ul>
        </section>
        <section className="max-w-3xl mb-12">
          <h2 className="text-2xl font-bold mb-6 font-sans">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {c.faqs.map((f) => (
              <div key={f.q}>
                <h3 className="font-bold mb-2 font-sans">{f.q}</h3>
                <p className="text-[#666666] leading-relaxed font-sans">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
        <nav aria-label="Related services" className="max-w-3xl mb-10 flex flex-wrap gap-3">
          {([['/seo-services-saudi-arabia','SEO Services Saudi Arabia'],['/web-development-saudi-arabia','Web Development Saudi Arabia'],['/ai-expert-saudi-arabia','AI Expert Saudi Arabia'],['/blogs','Articles']] as const)
            .filter(([href]) => href !== c.path)
            .map(([href, label]) => (
              <a key={href} href={href} className="px-4 py-2 border border-black/10 rounded-full text-sm font-semibold hover:border-[#C93A1E] hover:text-[#C93A1E] transition-colors">{label}</a>
            ))}
        </nav>
        <p className="max-w-3xl mb-8 text-[#666666] font-sans">Injamul Hoque — Web Developer, SEO and AI Expert, serving clients across Saudi Arabia. Email ihmunna1234@gmail.com · Phone / WhatsApp +966 582 822 130.</p>
        <Link to="/contact" className="inline-block bg-[#C93A1E] text-white font-semibold px-8 py-3.5 rounded-full hover:opacity-90 transition-opacity">
          Start a project
        </Link>
      </main>
      <Footer />
    </div>
  );
}
