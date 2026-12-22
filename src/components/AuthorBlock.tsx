import { Facebook, Github, Instagram, Linkedin, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

/** X (Twitter) logo — lucide has no X icon; inline SVG copied from Footer. */
function XIcon() {
  return (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/**
 * Profile links — kept identical to the Person/Organization `sameAs` list in
 * index.html schema and the Footer social links, so the visible author block
 * and the structured data describe the same entity.
 */
const PROFILE_LINKS = [
  {
    label: 'GitHub (opens in new tab)',
    href: 'https://github.com/ihmunna1234',
    icon: <Github className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: 'LinkedIn (opens in new tab)',
    href: 'https://www.linkedin.com/in/injamul-hoque-164988224',
    icon: <Linkedin className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: 'Facebook (opens in new tab)',
    href: 'https://www.facebook.com/profile.php?id=100068977550578',
    icon: <Facebook className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: 'Instagram (opens in new tab)',
    href: 'https://www.instagram.com/ihmunna212/',
    icon: <Instagram className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: 'X (Twitter) (opens in new tab)',
    href: 'https://x.com/ihmunna212',
    icon: <XIcon />,
  },
] as const;

/**
 * Author/entity block (Month 2 #3): photo, role, Saudi Arabia, profile links.
 * Shown on the About section and at the end of every blog post so visitors
 * and Google can verify the same real person behind the site and articles.
 */
export function AuthorBlock() {
  return (
    <aside
      aria-label="About the author"
      className="bg-[#F9F9F7] border border-black/5 rounded-2xl p-6 md:p-8 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
        <img
          src="/gallery/profile-photo-CKHWKAEt.jpg"
          alt="Injamul Hoque — Web Developer, SEO and AI Expert in Saudi Arabia"
          width={96}
          height={96}
          loading="lazy"
          className="w-24 h-24 rounded-full object-cover border-2 border-[#FF5733]/30 shrink-0"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C93A1E] mb-1 font-sans">
            Written by
          </p>
          <p className="text-xl font-bold text-[#121212] font-sans">Injamul Hoque</p>
          <p className="text-sm font-medium text-[#121212] mt-0.5">
            Web Developer, SEO and AI Expert
          </p>
          <p className="flex items-center justify-center sm:justify-start gap-1.5 text-sm text-[#666666] mt-1">
            <MapPin className="w-4 h-4 text-[#C93A1E]" aria-hidden="true" />
            Saudi Arabia — serving clients nationwide
          </p>
          <p className="text-sm md:text-base text-[#666666] leading-relaxed mt-3 font-sans">
            I build fast, modern websites and combine technical SEO, AI SEO/AEO, and practical
            AI automation so businesses across Saudi Arabia get found on Google and in AI
            answers — and turn that visibility into enquiries, bookings, and sales.{' '}
            <Link
              to="/contact"
              className="font-semibold text-[#C93A1E] underline underline-offset-2 hover:text-[#FF5733] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5733]"
            >
              Start a project
            </Link>
          </p>
          <ul className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4" aria-label="Injamul Hoque on other platforms">
            {PROFILE_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label={link.label}
                  className="w-11 h-11 min-w-11 min-h-11 border border-black/10 rounded-lg flex items-center justify-center text-[#666666] hover:text-[#C93A1E] hover:border-[#FF5733] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5733]"
                >
                  {link.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
