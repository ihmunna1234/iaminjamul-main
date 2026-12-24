import type { MouseEvent as ReactMouseEvent, ReactElement } from "react";
import { ArrowUp, Facebook, Github, Instagram, Linkedin, Youtube } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF5733]";

const ICON_BUTTON =
  "w-11 h-11 min-w-11 min-h-11 border border-white/10 rounded-lg flex items-center justify-center text-white/70 hover:text-[#FF5733] hover:border-[#FF5733] transition-colors";

const QUICK_LINK =
  "text-white/70 hover:text-[#FF5733] transition-colors text-sm font-medium py-3 inline-block";

/** X (Twitter) logo — lucide has no X icon; inline SVG copied from HeroSection. */
function XIcon() {
  return (
    <svg
      className="w-4 h-4 fill-current"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: "Facebook (opens in new tab)",
    href: "https://www.facebook.com/profile.php?id=100068977550578",
    icon: <Facebook className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: "Instagram (opens in new tab)",
    href: "https://www.instagram.com/ihmunna212/",
    icon: <Instagram className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: "X (Twitter) (opens in new tab)",
    href: "https://x.com/ihmunna212",
    icon: <XIcon />,
  },
  {
    label: "LinkedIn (opens in new tab)",
    href: "https://www.linkedin.com/in/injamul-hoque-164988224",
    icon: <Linkedin className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: "GitHub (opens in new tab)",
    href: "https://github.com/ihmunna1234",
    icon: <Github className="w-5 h-5" aria-hidden="true" />,
  },
  {
    label: "YouTube (opens in new tab)",
    href: "https://www.youtube.com/@injamul_hoque_official",
    icon: <Youtube className="w-5 h-5" aria-hidden="true" />,
  },
] as const;

type SectionHash = "#home" | "#works";

/** 'smooth' unless the user prefers reduced motion, then jump instantly. */
function scrollBehavior(): ScrollBehavior {
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return "auto";
  }
  return "smooth";
}

export function Footer(): ReactElement {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const navigate = useNavigate();

  /**
   * Cross-page anchor behaviour (same mechanism as Navbar):
   * on `/` scroll to the section directly; elsewhere write
   * `pendingScrollHash` and SPA-navigate to `/`, where Navbar's
   * reader scrolls to the section on arrival.
   */
  const scrollToSection = (hash: SectionHash) => {
    if (location.pathname === "/") {
      document
        .querySelector(hash)
        ?.scrollIntoView({ behavior: scrollBehavior() });
    } else {
      sessionStorage.setItem("pendingScrollHash", hash);
      navigate("/");
    }
  };

  const handleHomeClick = () => {
    scrollToSection("#home");
  };

  const handleAnchorClick =
    (hash: SectionHash) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      scrollToSection(hash);
    };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };

  return (
    <footer className="pt-10 pb-8 md:py-16 border-t border-white/10 bg-[#121212]">
      <div className="container-wide">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-8 md:gap-8">
          {/* Brand block */}
          <div className="text-center md:text-left">
            <a
              href="/"
              aria-label="Injamul.Hoque — back to home"
              onClick={(e) => { e.preventDefault(); handleHomeClick(); }}
              className={`cursor-pointer text-center md:text-left inline-block ${FOCUS_RING} rounded`}
            >
              <span className="font-sans text-4xl md:text-5xl font-black text-white tracking-tight">
                Injamul.Hoque
              </span>
            </a>
            <p className="text-white/60 text-sm md:text-base mt-3 md:mt-4 max-w-md mx-auto md:mx-0">
              Web Developer, SEO and AI Expert
            </p>
          </div>

          {/* Quick Links */}
          <nav aria-label="Footer">
            <h2 className="text-sm font-semibold tracking-widest uppercase text-white/75 text-center md:text-left">
              Quick Links
            </h2>
            <ul className="mt-3 md:mt-4 grid grid-cols-2 gap-x-2 gap-y-0 max-w-xs mx-auto text-center md:max-w-none md:mx-0 md:text-left md:flex md:flex-col">
              <li>
                <a
                  href="/"
                  onClick={(e) => { e.preventDefault(); handleHomeClick(); }}
                  className={`${QUICK_LINK} ${FOCUS_RING} rounded cursor-pointer`}
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/#works"
                  onClick={handleAnchorClick("#works")}
                  className={`${QUICK_LINK} ${FOCUS_RING} rounded`}
                >
                  Work
                </a>
              </li>
              <li>
                {/* scrollTo(0, 0) relies on the app having no scroll restoration / ScrollToTop — if one is added, this becomes redundant. */}
                <Link
                  to="/blogs"
                  onClick={() => window.scrollTo(0, 0)}
                  className={`${QUICK_LINK} ${FOCUS_RING} rounded`}
                >
                  Blogs
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  onClick={() => window.scrollTo(0, 0)}
                  className={`${QUICK_LINK} ${FOCUS_RING} rounded`}
                >
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href="https://mariyam.iaminjamul.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${QUICK_LINK} ${FOCUS_RING} rounded`}
                >
                  Mariyam's AI Agency
                </a>
              </li>
            </ul>
          </nav>

          {/* Connect / socials */}
          <div>
            <h2 className="text-sm font-semibold tracking-widest uppercase text-white/75 text-center md:text-left">
              Connect
            </h2>
            <div className="mt-3 md:mt-4 flex flex-wrap gap-2.5 md:gap-3 justify-center md:justify-start">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className={`${ICON_BUTTON} ${FOCUS_RING}`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 mt-8 md:mt-12 pt-5 md:pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 md:gap-4">
          {/* Two intentional lines on mobile (no orphaned "FUTURE"); one line from sm up. */}
          <p className="text-white/60 text-sm font-medium tracking-wide text-center sm:text-left">
            <span className="block sm:inline">
              © {currentYear}{" "}
              <span className="text-[#FF5733]">INJAMUL HOQUE</span>
            </span>{" "}
            <span className="block sm:inline">
              <span aria-hidden="true" className="hidden sm:inline">
                •{" "}
              </span>
              ARCHITECTING THE FUTURE
            </span>
          </p>
          <button
            type="button"
            aria-label="Back to top"
            onClick={handleBackToTop}
            className={`${ICON_BUTTON} ${FOCUS_RING}`}
          >
            <ArrowUp className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
