import { useState, useEffect } from 'react';
import { Github, Linkedin, Facebook, Instagram } from 'lucide-react';
const heroPhoto = '/gallery/profile-photo-CKHWKAEt.jpg';
import { motion } from 'framer-motion';

const professions = ['Web Developer', 'SEO Expert', 'AI Expert'];

export function HeroSection() {
  const handleContactClick = () => {
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % professions.length);
        setFade(true);
      }, 500);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="home"
      className="min-h-screen bg-[#F9F9F7] relative overflow-hidden flex flex-col justify-between"
    >
      {/* Subtle Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{
        backgroundImage: 'linear-gradient(#121212 1px, transparent 1px), linear-gradient(90deg, #121212 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />

      {/* Main Content */}
      <div className="container-narrow flex-1 flex flex-col justify-center pt-28 pb-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* Left Column - Profile Image with elegant circular border */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative flex justify-center items-center"
          >
            <div className="relative w-[260px] aspect-[4/5] sm:w-[320px] md:w-[380px]">
              {/* Outer delicate border */}
              <div className="absolute inset-0 rounded-3xl border border-[#FF5733]/20 scale-105" />
              <div className="absolute inset-0 rounded-3xl border-2 border-dashed border-[#FF5733]/40 scale-102" />

              {/* Profile Image Wrap */}
              <div className="absolute inset-0 rounded-3xl overflow-hidden border border-black/5 bg-white shadow-lg p-2">
                <img
                  src={heroPhoto}
                  width={979} height={1341} fetchPriority="high" decoding="async"
                  alt="Injamul Hoque, Web Developer, SEO and AI Expert in Saudi Arabia"
                  className="w-full h-full object-cover rounded-2xl filter contrast-[1.02]"
                />
              </div>
            </div>
          </motion.div>

          {/* Right Column - Text Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
            className="z-10 flex flex-col justify-center text-left lg:text-left"
          >
            <p className="text-[#C93A1E] text-sm md:text-base font-bold uppercase tracking-wider mb-3 font-sans">
              Hello, I'm
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-[#121212] leading-tight mb-6 font-serif">
              Injamul Hoque
              {/* Rotating title */}
              <span className="flex items-center justify-start lg:justify-start text-xl sm:text-2xl md:text-3xl font-sans font-bold mt-2 min-h-[1.5em]">
                <span className="text-[#666666]">And I'm a </span>
                <span className={`text-[#C93A1E] ml-1.5 transition-all duration-500 transform ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                  }`}>
                  {professions[index]}
                </span>
              </span>
            </h1>

            <p className="text-[#666666] text-sm sm:text-base leading-relaxed mb-8 max-w-lg mx-0 lg:mx-0 font-sans">
              Web Developer, SEO and AI Expert serving clients across Saudi Arabia. I build fast websites,
              grow Google and AI-answer visibility, and turn ideas into highly optimized digital experiences.
            </p>

            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-3 mb-8 justify-start lg:justify-start">
              <a
                href="https://github.com/ihmunna1234"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-10 h-10 border border-black/10 rounded-lg flex items-center justify-center text-[#666666] hover:text-[#C93A1E] hover:border-[#C93A1E] transition-all duration-200 bg-white shadow-sm"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/in/injamul-hoque-164988224"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 border border-black/10 rounded-lg flex items-center justify-center text-[#666666] hover:text-[#C93A1E] hover:border-[#C93A1E] transition-all duration-200 bg-white shadow-sm"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://x.com/ihmunna212"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                className="w-10 h-10 border border-black/10 rounded-lg flex items-center justify-center text-[#666666] hover:text-[#C93A1E] hover:border-[#C93A1E] transition-all duration-200 bg-white shadow-sm"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=100068977550578"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 border border-black/10 rounded-lg flex items-center justify-center text-[#666666] hover:text-[#C93A1E] hover:border-[#C93A1E] transition-all duration-200 bg-white shadow-sm"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/ihmunna212/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 border border-black/10 rounded-lg flex items-center justify-center text-[#666666] hover:text-[#C93A1E] hover:border-[#C93A1E] transition-all duration-200 bg-white shadow-sm"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 justify-start lg:justify-start">
              <a
                href="/#contact"
                onClick={(e) => { e.preventDefault(); handleContactClick(); }}
                className="px-8 py-3 bg-[#121212] hover:bg-[#C93A1E] text-white font-bold text-sm rounded-lg transition-all duration-200 shadow-sm"
              >
                Contact Me
              </a>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Stats Bar at Bottom */}
      <div className="border-t border-black/5 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-black/5">
            {[
              { value: '7+', label: 'Years of experience' },
              { value: '10+', label: 'Projects delivered' },
              { value: '10+', label: 'Technologies mastered' },
              { value: 'Saudi Arabia', label: 'Serving clients nationwide' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 + i * 0.1 }}
                className="py-6 md:py-8 px-2 sm:px-4 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 text-center min-w-0"
              >
                <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#121212] font-sans tracking-tight break-words leading-tight">
                  {stat.value}
                </span>
                <span className="text-[#666666] text-xs md:text-sm leading-tight text-center sm:text-left">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
