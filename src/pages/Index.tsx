import { useState, useEffect, lazy, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Preloader } from '@/components/Preloader';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
const AboutSection = lazy(() => import('@/components/sections/AboutSection').then(m => ({ default: m.AboutSection })));
const SaudiServicesSection = lazy(() => import('@/components/sections/SaudiServicesSection').then(m => ({ default: m.SaudiServicesSection })));
const ExperienceSection = lazy(() => import('@/components/sections/ExperienceSection').then(m => ({ default: m.ExperienceSection })));
const MyWorkSection = lazy(() => import('@/components/sections/MyWorkSection').then(m => ({ default: m.MyWorkSection })));
const CertificationsSection = lazy(() => import('@/components/sections/CertificationsSection').then(m => ({ default: m.CertificationsSection })));
const PhotoGallerySection = lazy(() => import('@/components/sections/PhotoGallerySection').then(m => ({ default: m.PhotoGallerySection })));
const TestimonialsSection = lazy(() => import('@/components/sections/TestimonialsSection').then(m => ({ default: m.TestimonialsSection })));
const BlogSection = lazy(() => import('@/components/sections/BlogSection').then(m => ({ default: m.BlogSection })));
const FreelanceCTASection = lazy(() => import('@/components/sections/FreelanceCTASection').then(m => ({ default: m.FreelanceCTASection })));
const FAQSection = lazy(() => import('@/components/sections/FAQSection').then(m => ({ default: m.FAQSection })));
const ContactSection = lazy(() => import('@/components/sections/ContactSection').then(m => ({ default: m.ContactSection })));
import { Footer } from '@/components/Footer';
import { setPageMeta } from '@/lib/seo';

const Index = () => {
  // Splash only on first load in this tab — back/forward navigation must
  // never sit behind (or get stuck on) the preloader.
  const [isLoading, setIsLoading] = useState(() => {
    try { return !sessionStorage.getItem('preloader-shown'); } catch { return true; }
  });

  // Restore homepage title/description/canonical when navigating back
  // from a service or blog page (which overwrote them via setPageMeta).
  useEffect(() => {
    setPageMeta({
      title: 'Injamul Hoque | Web Developer, SEO and AI Expert',
      desc: 'Injamul Hoque is a Web Developer, SEO and AI Expert in Saudi Arabia offering SEO, AI SEO/AEO, React and WordPress websites, and AI-powered digital growth support.',
      path: '/',
      image: '/gallery/profile-photo-CKHWKAEt.jpg',
    });
  }, []);

  useEffect(() => {
    // Static preloader in index.html paints first; remove it once React's
    // own Preloader has painted so there is no homepage flash or gap.
    const raf = requestAnimationFrame(() => {
      document.getElementById('initial-preloader')?.remove();
      document.getElementById('initial-preloader-style')?.remove();
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    // Short branded splash only — keep LCP fast
    const timer = setTimeout(() => {
      setIsLoading(false);
      try { sessionStorage.setItem('preloader-shown', '1'); } catch { /* private mode */ }
    }, isLoading ? 400 : 0);

    // Disable body scroll when loading
    if (isLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = 'unset';
    };
  }, [isLoading]);

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading && <Preloader />}
      </AnimatePresence>

      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <HeroSection />
          <Suspense fallback={null}>
          <AboutSection />
          <SaudiServicesSection />
          <ExperienceSection />
          <MyWorkSection />
          <CertificationsSection />
          <PhotoGallerySection />
          <TestimonialsSection />
          <BlogSection />
          <FreelanceCTASection />
          <FAQSection />
          <ContactSection />
          </Suspense>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
