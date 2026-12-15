import { useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export type ServiceKind = 'seo' | 'web';

const content = {
  seo: {
    title: 'SEO Services Saudi Arabia | Injamul Hoque',
    desc: 'SEO services in Saudi Arabia by Injamul Hoque: technical SEO, local SEO, AI SEO and AEO to grow Google visibility and enquiries.',
    h1: 'SEO Services Saudi Arabia',
    intro:
      'I help businesses in Saudi Arabia get found on Google and in AI answers. My SEO services in Saudi Arabia combine technical fixes, keyword-led content, local SEO, and AI SEO/AEO — practical work, measured by visibility and enquiries, not vanity reports.',
    points: [
      ['Technical SEO', 'Site speed, indexing, canonicals, structured data, and crawl fixes so Google can read your site properly.'],
      ['Local SEO Saudi Arabia', 'Google Business Profile, location pages, and local keywords so nearby customers find you first.'],
      ['AI SEO / AEO', 'Answer-first content, schema, and llms.txt so AI tools can understand and cite your business.'],
      ['Content & Keywords', 'Keyword research for Saudi Arabia search demand, then pages and articles built around what buyers actually search.'],
    ],
  },
  web: {
    title: 'Web Development Saudi Arabia | Injamul Hoque',
    desc: 'Web development in Saudi Arabia by Injamul Hoque: fast React and WordPress websites for businesses, built SEO-ready for enquiries and sales.',
    h1: 'Web Development Saudi Arabia',
    intro:
      'I am a web developer in Saudi Arabia building fast, responsive websites for businesses that need enquiries, bookings, and sales. Every site is SEO-ready from day one — clean structure, fast loading, and content Google and AI tools can understand.',
    points: [
      ['React Websites', 'Modern React and TypeScript websites and web apps with clean, maintainable code.'],
      ['WordPress Development', 'WordPress sites that are easy to update, with SEO structure, speed, and security basics covered.'],
      ['SEO-Ready Build', 'Titles, headings, schema, sitemap, and performance built in — not added as an afterthought.'],
      ['Support & Growth', 'Ongoing updates, SEO monitoring, and content support after launch.'],
    ],
  },
} as const;

export default function ServicePage({ kind }: { kind: ServiceKind }) {
  const c = content[kind];
  useEffect(() => {
    document.title = c.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', c.desc);
    document.querySelector('link[rel="canonical"]')?.setAttribute(
      'href',
      `https://www.iaminjamul.com/${kind === 'seo' ? 'seo-services-saudi-arabia' : 'web-development-saudi-arabia'}`,
    );
  }, [c, kind]);

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#121212]">
      <Navbar />
      <main className="container-narrow pt-32 pb-20">
        <p className="text-[#FF5733] text-sm font-bold uppercase tracking-wider mb-3 font-sans">Injamul Hoque — Saudi Arabia</p>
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
        <a
          href="/#contact"
          className="inline-block bg-[#FF5733] text-white font-semibold px-8 py-3.5 rounded-full hover:opacity-90 transition-opacity"
        >
          Start a project
        </a>
      </main>
      <Footer />
    </div>
  );
}
