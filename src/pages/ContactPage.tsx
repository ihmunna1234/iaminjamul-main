import { useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ContactSection } from '@/components/sections/ContactSection';
import { setPageMeta, injectSchema, breadcrumbSchema } from '@/lib/seo';

export default function ContactPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
    setPageMeta({
      title: 'Contact | Injamul Hoque — Web Developer, SEO and AI Expert',
      desc: 'Contact Injamul Hoque, Web Developer, SEO and AI Expert serving clients across Saudi Arabia. Send a project enquiry by form, email, phone, or WhatsApp.',
      path: '/contact',
    });
    const cleanups = [
      injectSchema('contact-schema', {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact Injamul Hoque',
        url: 'https://www.iaminjamul.com/contact',
        about: { '@id': 'https://www.iaminjamul.com/#person' },
      }),
      injectSchema('breadcrumb-schema', breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Contact', path: '/contact' },
      ])),
    ];
    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#121212]">
      <Navbar />
      <main className="pt-24 md:pt-28">
        <div className="container-narrow text-center pt-6 md:pt-10 -mb-6 md:-mb-8">
          <p className="text-[#C93A1E] text-xs md:text-sm font-bold uppercase tracking-widest mb-3 font-sans">
            Start a project
          </p>
          <h1 className="text-4xl md:text-6xl font-bold font-serif leading-tight">
            Contact Injamul Hoque
          </h1>
          <p className="text-[#666666] text-sm md:text-lg leading-relaxed max-w-2xl mx-auto mt-4 font-sans">
            Tell me about your website, SEO, or AI project. Fill in the form below,
            or reach me directly by email, phone, or WhatsApp.
          </p>
        </div>
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
