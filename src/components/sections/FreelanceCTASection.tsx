import { MessageCircle } from 'lucide-react';

export function FreelanceCTASection() {
  const handleHireClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-16 md:py-24 bg-paper text-ink relative overflow-hidden">
      <div className="container-narrow relative z-10">
        {/* Flat Ink panel, 0 radius */}
        <div className="bg-ink text-white px-6 py-12 md:px-12 md:py-16">
          <div className="text-left max-w-2xl">
            <h2 className="font-display text-3xl md:text-5xl font-extrabold leading-tight mb-6">
              Hello 👋 I&rsquo;m available for freelance work
            </h2>

            <div className="flex flex-wrap items-center gap-3 mb-10 text-sm">
              <span className="text-white/60">For quick response:</span>
              <a
                href="https://wa.me/966582822130"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white font-medium underline-offset-4 hover:underline hover:text-signal transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-signal" />
                Chat now
              </a>
            </div>

            <a
              href="#contact"
              onClick={handleHireClick}
              className="inline-flex rounded-md bg-white hover:bg-signal-ink hover:text-white text-ink font-medium px-8 py-4 transition-colors text-sm"
            >
              Contact Me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
