import { Search, Code, Bot, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '../animations/ScrollReveal';

const services = [
  {
    icon: Search,
    title: 'SEO Services Saudi Arabia',
    description:
      'SEO services in Saudi Arabia for businesses that want more Google visibility: technical SEO, local SEO, content optimization, and AI SEO/AEO so your business can be found in search and AI answers.',
    href: '/seo-services-saudi-arabia',
    linkText: 'SEO services in Saudi Arabia',
  },
  {
    icon: Code,
    title: 'Web Developer Saudi Arabia',
    description:
      'Web development in Saudi Arabia: fast, responsive React and WordPress websites built for enquiries, bookings, and sales — with clean code and SEO-ready structure from day one.',
    href: '/web-development-saudi-arabia',
    linkText: 'Web development in Saudi Arabia',
  },
  {
    icon: Bot,
    title: 'AI Expert Saudi Arabia',
    description:
      'AI expertise for Saudi businesses: AI SEO/AEO so AI tools can find and cite you, plus practical AI automation and AI-powered website features that save time and grow enquiries.',
    href: '/ai-expert-saudi-arabia',
    linkText: 'AI Expert services in Saudi Arabia',
  },
];

export function SaudiServicesSection() {
  return (
    <section id="services-saudi-arabia" className="py-14 bg-[#F9F9F7] text-[#121212] border-t border-black/5">
      <div className="container-narrow">
        <div className="text-center mb-12">
          <ScrollReveal delay={0.1}>
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#FF5733]/25 text-[#C93A1E] bg-[#FF5733]/5 mb-4 font-sans">
              Web Developer, SEO and AI Expert
            </span>
          </ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-bold font-serif">
            Web Development, SEO &amp; AI <span className="text-[#C93A1E]">Expert Services</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <ScrollReveal key={s.title} delay={0.2 + i * 0.1}>
              <article className="bg-white border border-black/5 hover:border-[#FF5733]/30 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 h-full">
                <s.icon className="w-10 h-10 text-[#C93A1E] mb-4" />
                <h3 className="text-2xl font-bold mb-3 font-sans">{s.title}</h3>
                <p className="text-[#666666] leading-relaxed mb-6 font-sans">{s.description}</p>
                <Link to={s.href} className="inline-flex items-center gap-2 font-semibold text-[#C93A1E] hover:gap-3 transition-all">
                  {s.linkText} <ArrowRight className="w-4 h-4" />
                </Link>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
