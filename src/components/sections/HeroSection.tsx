import { useState, useEffect } from 'react';
import { Github, Linkedin, Facebook, Instagram } from 'lucide-react';
const heroPhoto = '/gallery/profile-photo-CKHWKAEt.jpg';

const professions = ['Web Developer', 'AI Expert', 'SEO Expert', 'Digital Marketer'];

/** Measurement rule with tick marks along the top edge of the drawing sheet. */
function MeasureRule() {
  const ticks = Array.from({ length: 25 }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      className="flex items-end justify-between border-b border-ink/60 px-1 pb-0"
    >
      {ticks.map((i) => (
        <span
          key={i}
          className={`w-px bg-ink/60 ${i % 5 === 0 ? 'h-3' : 'h-1.5'}`}
        />
      ))}
    </div>
  );
}

/** Corner registration marks for the drawing-sheet frame. */
function RegistrationMarks() {
  const base = 'absolute w-5 h-5 border-ink';
  return (
    <>
      <span aria-hidden="true" className={`${base} -top-2.5 -left-2.5 border-t-2 border-l-2`} />
      <span aria-hidden="true" className={`${base} -top-2.5 -right-2.5 border-t-2 border-r-2`} />
      <span aria-hidden="true" className={`${base} -bottom-2.5 -left-2.5 border-b-2 border-l-2`} />
      <span aria-hidden="true" className={`${base} -bottom-2.5 -right-2.5 border-b-2 border-r-2`} />
    </>
  );
}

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
      className="min-h-screen bg-paper relative overflow-hidden flex flex-col justify-between"
    >
      {/* Main Content */}
      <div className="container-narrow flex-1 flex flex-col justify-center pt-28 pb-8">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* Left Column - Portrait as a technical drawing sheet */}
          <div className="relative flex justify-start items-center">
            <div className="hero-frame-in relative w-[260px] sm:w-[320px] md:w-[380px]">
              <RegistrationMarks />
              {/* Drawing-sheet frame: single ink border, grid confined inside */}
              <div
                className="relative border-2 border-ink bg-white p-3"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(23,33,29,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(23,33,29,0.06) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              >
                <MeasureRule />
                <div className="relative mt-3 aspect-[4/5] overflow-hidden bg-white">
                  <img
                    src={heroPhoto}
                    alt="Injamul Hoque Portrait"
                    className="relative w-full h-full object-cover"
                  />
                </div>
                {/* Caption strip — drawing label */}
                <p className="mt-3 flex items-baseline gap-2 text-sm text-mute">
                  <span className="font-display font-extrabold text-ink">Fig. 01</span>
                  <span>Injamul Hoque Portrait</span>
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Text Content */}
          <div className="hero-name-in z-10 flex flex-col justify-center text-left lg:text-left">
            <p className="text-mute text-sm md:text-base font-medium mb-3">
              Hello, I&apos;m
            </p>
            <h1
              className="font-display font-black text-ink leading-[0.95] mb-4"
              style={{ fontSize: 'clamp(3rem, 8vw, 5.5rem)' }}
            >
              Injamul Hoque
            </h1>

            {/* Dynamic Profession — the one place mono is used (plan §5) */}
            <p className="text-base sm:text-lg md:text-xl font-medium mb-6 min-h-[2em] flex items-center justify-start lg:justify-start font-mono">
              <span className="text-mute">And I&apos;m a&nbsp;</span>
              <span className={`text-signal-ink font-medium transition-all duration-500 transform ${fade ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
                {professions[index]}
              </span>
              <span aria-hidden="true" className="caret-blink ml-1 inline-block w-[2px] h-[1.2em] bg-signal" />
            </p>

            <p className="text-mute text-sm sm:text-base leading-relaxed mb-8 max-w-[62ch] lg:mx-0 font-sans">
              A versatile professional specializing in sales, education consulting,
              SEO, and web development. Turning ideas into functional, clean, and
              highly optimized digital experiences.
            </p>

            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-3 mb-8 justify-start lg:justify-start">
              <a
                href="https://github.com/ihmunna1234"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-10 h-10 border border-ink rounded-md flex items-center justify-center text-mute hover:text-signal hover:border-signal transition-colors duration-200 bg-white"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/in/injamul-hoque-164988224"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 border border-ink rounded-md flex items-center justify-center text-mute hover:text-signal hover:border-signal transition-colors duration-200 bg-white"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://x.com/ihmunna212"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                className="w-10 h-10 border border-ink rounded-md flex items-center justify-center text-mute hover:text-signal hover:border-signal transition-colors duration-200 bg-white"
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
                className="w-10 h-10 border border-ink rounded-md flex items-center justify-center text-mute hover:text-signal hover:border-signal transition-colors duration-200 bg-white"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/ihmunna212/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 border border-ink rounded-md flex items-center justify-center text-mute hover:text-signal hover:border-signal transition-colors duration-200 bg-white"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 justify-start lg:justify-start">
              <button
                onClick={handleContactClick}
                className="px-8 py-3 bg-ink hover:bg-signal-ink text-white font-bold text-sm rounded-md transition-colors duration-200"
              >
                Contact Me
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Stats Bar at Bottom — flat strip, no dividers, no card */}
      <div className="bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {[
              { value: '7+', label: 'Years of experience' },
              { value: '100+', label: 'Projects completed' },
              { value: '10+', label: 'Technologies mastered' },
              { value: '50+', label: 'Satisfied Clients' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="py-6 md:py-8 px-4 flex items-center justify-start gap-3"
              >
                <span className="font-display text-3xl md:text-4xl font-extrabold text-ink tracking-tight">
                  {stat.value}
                </span>
                <span className="text-mute text-xs md:text-sm leading-tight">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
