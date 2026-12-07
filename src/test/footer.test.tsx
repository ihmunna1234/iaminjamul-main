/**
 * Footer redesign tests (TDD RED — written before implementation).
 *
 * Spec: FOOTER_SPEC.md §11, as corrected by the architect review (§16).
 *
 * NOTE (A) — cross-page anchor landing is NOT asserted here: the spec's
 * §4/R5 claim that Navbar's retry loop "covers the 3s preloader" is FALSE.
 * The retry window is ~1.1s (10 x 100ms from Navbar.tsx) and the sections
 * render unconditionally, so no retry ever fires while `overflow: hidden`
 * is set. Whether a click on Work/Contact from /blogs actually lands on
 * the section after the preloader clears can only be verified in the
 * vite-preview gate (spec §15) — jsdom cannot test that race. These tests
 * assert only the footer-side half of the contract: the pendingScrollHash
 * write + the SPA navigation to `/`.
 *
 * Corrections applied (spec §16):
 * (B) Logo from a non-home page must set sessionStorage `pendingScrollHash`
 *     to '#home' then navigate to `/` (no ScrollToTop exists in the app).
 * (C) Home is a button/handler like the logo (NOT a plain <Link to="/">);
 *     the Blogs click must call window.scrollTo(0, 0) so it lands at the
 *     top of the list from a scrolled /blog/:id page.
 * (F) Querying social links by role + accessible name would PASS against
 *     the current footer (the text links already carry the aria-labels);
 *     what fails today is the icon-presence assertion — hence the svg /
 *     icon-only assertions below.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, within, cleanup } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { Footer } from "@/components/Footer";

const GITHUB_URL = "https://github.com/ihmunna1234";
const LINKEDIN_URL = "https://www.linkedin.com/in/injamul-hoque-164988224";
const X_URL = "https://x.com/ihmunna212";

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="router-location">{location.pathname}</div>;
}

/**
 * Renders <Footer /> at `path` with the home-page section targets present
 * (as they are on `/`), plus a probe showing the router location.
 * Attaches a per-element scrollIntoView spy to each target so tests can
 * assert WHICH section was scrolled to.
 */
function renderFooterAt(path: string) {
  const utils = render(
    <MemoryRouter initialEntries={[path]}>
      <div id="home" />
      <div id="works" />
      <div id="contact" />
      <LocationProbe />
      <Footer />
    </MemoryRouter>,
  );
  const spies = {
    home: vi.fn(),
    works: vi.fn(),
    contact: vi.fn(),
  };
  (document.getElementById("home") as HTMLElement).scrollIntoView = spies.home;
  (document.getElementById("works") as HTMLElement).scrollIntoView =
    spies.works;
  (document.getElementById("contact") as HTMLElement).scrollIntoView =
    spies.contact;
  return { ...utils, spies };
}

function currentPath() {
  return screen.getByTestId("router-location").textContent;
}

function footerNav() {
  return screen.getByRole("navigation", { name: "Footer" });
}

describe("Footer", () => {
  let scrollToMock: ReturnType<typeof vi.fn>;
  let originalScrollIntoView: PropertyDescriptor | undefined;
  let originalScrollTo: PropertyDescriptor | undefined;

  beforeEach(() => {
    sessionStorage.clear();
    // Save the originals so afterEach can restore them exactly instead of
    // relying on vi.restoreAllMocks() alone (which does not undo
    // defineProperty overrides).
    originalScrollIntoView = Object.getOwnPropertyDescriptor(
      Element.prototype,
      "scrollIntoView"
    );
    originalScrollTo = Object.getOwnPropertyDescriptor(window, "scrollTo");
    // jsdom has no scrollIntoView / scrollTo implementation (spec §9 R7).
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      writable: true,
      value: vi.fn(),
    });
    scrollToMock = vi.fn();
    Object.defineProperty(window, "scrollTo", {
      configurable: true,
      writable: true,
      value: scrollToMock,
    });
  });

  afterEach(() => {
    cleanup();
    if (originalScrollIntoView) {
      Object.defineProperty(
        Element.prototype,
        "scrollIntoView",
        originalScrollIntoView
      );
    } else {
      delete (Element.prototype as Record<string, unknown>).scrollIntoView;
    }
    if (originalScrollTo) {
      Object.defineProperty(window, "scrollTo", originalScrollTo);
    } else {
      delete (window as Record<string, unknown>).scrollTo;
    }
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  describe("landmarks & structure", () => {
    it("renders a <footer> landmark", () => {
      renderFooterAt("/");
      expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    });

    it("renders a <nav aria-label='Footer'> containing the quick links", () => {
      renderFooterAt("/");
      const nav = footerNav();
      expect(nav.tagName).toBe("NAV");
      expect(within(nav).getByText("Home")).toBeInTheDocument();
      expect(within(nav).getByText("Work")).toBeInTheDocument();
      expect(within(nav).getByText("Blogs")).toBeInTheDocument();
      expect(within(nav).getByText("Contact")).toBeInTheDocument();
    });

    it("renders the big Injamul.Hoque wordmark", () => {
      renderFooterAt("/");
      const wordmark = screen.getByText("Injamul.Hoque");
      expect(wordmark).toBeInTheDocument();
      // Heading-level prominence via size, not an <h1> (spec §11.1).
      expect(wordmark.className).toMatch(/text-4xl|text-5xl/);
    });

    it("renders the tagline about him", () => {
      renderFooterAt("/");
      expect(
        screen.getByText(/Digital Specialist, SEO Expert & Developer/)
      ).toBeInTheDocument();
    });
  });

  describe("quick links — exact targets", () => {
    it("has exactly the four quick links Home, Work, Blogs, Contact — no extras", () => {
      renderFooterAt("/");
      const nav = footerNav();
      const controls = Array.from(nav.querySelectorAll("a, button"));
      expect(controls.map((el) => el.textContent?.trim())).toEqual([
        "Home",
        "Work",
        "Blogs",
        "Contact",
      ]);
    });

    it("quick links have ~44px targets (py-2.5)", () => {
      renderFooterAt("/");
      const nav = footerNav();
      const controls = Array.from(nav.querySelectorAll("a, button"));
      expect(controls.length).toBe(4);
      for (const el of controls) {
        expect(el.className).toContain("py-2.5");
      }
    });

    it("Home is a button with a handler, not a plain link (architect correction C)", () => {
      renderFooterAt("/");
      const nav = footerNav();
      expect(
        within(nav).getByRole("button", { name: /^home$/i })
      ).toBeInTheDocument();
      expect(
        within(nav).queryByRole("link", { name: /^home$/i })
      ).not.toBeInTheDocument();
    });

    it("Work points to #works — not #work", () => {
      renderFooterAt("/");
      const work = within(footerNav()).getByText("Work");
      const anchor = work.closest("a");
      expect(anchor).not.toBeNull();
      expect(anchor?.getAttribute("href")).toMatch(/#works$/);
      expect(anchor?.getAttribute("href")).not.toBe("#work");
    });

    it("Blogs points to /blogs", () => {
      renderFooterAt("/");
      const blogs = within(footerNav()).getByText("Blogs");
      const anchor = blogs.closest("a");
      expect(anchor).not.toBeNull();
      expect(anchor?.getAttribute("href")).toBe("/blogs");
    });

    it("Contact points to #contact", () => {
      renderFooterAt("/");
      const contact = within(footerNav()).getByText("Contact");
      const anchor = contact.closest("a");
      expect(anchor).not.toBeNull();
      expect(anchor?.getAttribute("href")).toMatch(/#contact$/);
    });
  });

  describe("socials — icons with accessible names and safe externals", () => {
    it("has GitHub, LinkedIn and X links with the exact URLs, target _blank and rel noopener noreferrer", () => {
      renderFooterAt("/");
      const cases: Array<[string, string]> = [
        ["GitHub (opens in new tab)", GITHUB_URL],
        ["LinkedIn (opens in new tab)", LINKEDIN_URL],
        ["X (Twitter) (opens in new tab)", X_URL],
      ];
      for (const [name, href] of cases) {
        const link = screen.getByRole("link", { name });
        expect(link.getAttribute("href")).toBe(href);
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.getAttribute("rel")).toContain("noopener");
        expect(link.getAttribute("rel")).toContain("noreferrer");
      }
    });

    it("social links are icons only — each renders an svg and no visible text label", () => {
      renderFooterAt("/");
      for (const name of [
        "GitHub (opens in new tab)",
        "LinkedIn (opens in new tab)",
        "X (Twitter) (opens in new tab)",
      ]) {
        const link = screen.getByRole("link", { name });
        expect(link.querySelector("svg")).not.toBeNull();
        expect(link.textContent?.trim()).toBe("");
      }
    });

    it("social icons are aria-hidden", () => {
      renderFooterAt("/");
      for (const name of [
        "GitHub (opens in new tab)",
        "LinkedIn (opens in new tab)",
        "X (Twitter) (opens in new tab)",
      ]) {
        const link = screen.getByRole("link", { name });
        expect(link.querySelector("svg")?.getAttribute("aria-hidden")).toBe(
          "true"
        );
      }
    });
  });

  describe("logo button behaviour", () => {
    it("on / scrolls to #home and does not navigate or write pendingScrollHash", () => {
      const { spies } = renderFooterAt("/");
      const logoButton = screen.getByRole("button", {
        name: /injamul\.hoque/i,
      });
      expect(logoButton.getAttribute("aria-label")).toBe(
        "Injamul.Hoque — back to home"
      );
      fireEvent.click(logoButton);
      expect(spies.home).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "smooth" })
      );
      expect(spies.works).not.toHaveBeenCalled();
      expect(currentPath()).toBe("/");
      expect(sessionStorage.getItem("pendingScrollHash")).toBeNull();
    });

    it("from /blogs sets pendingScrollHash to #home AND navigates to / (architect correction B)", () => {
      renderFooterAt("/blogs");
      fireEvent.click(
        screen.getByRole("button", { name: /injamul\.hoque/i })
      );
      expect(sessionStorage.getItem("pendingScrollHash")).toBe("#home");
      expect(currentPath()).toBe("/");
    });
  });

  describe("quick-link behaviour", () => {
    it("Home button on / scrolls to #home (architect correction C)", () => {
      const { spies } = renderFooterAt("/");
      fireEvent.click(
        within(footerNav()).getByRole("button", { name: /^home$/i })
      );
      expect(spies.home).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "smooth" })
      );
      expect(currentPath()).toBe("/");
      expect(sessionStorage.getItem("pendingScrollHash")).toBeNull();
    });

    it("Home button from /blogs sets pendingScrollHash to #home and navigates to /", () => {
      renderFooterAt("/blogs");
      fireEvent.click(
        within(footerNav()).getByRole("button", { name: /^home$/i })
      );
      expect(sessionStorage.getItem("pendingScrollHash")).toBe("#home");
      expect(currentPath()).toBe("/");
    });

    it("Work on / scrolls directly to #works with no sessionStorage write", () => {
      const { spies } = renderFooterAt("/");
      fireEvent.click(within(footerNav()).getByText("Work"));
      expect(spies.works).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "smooth" })
      );
      expect(spies.home).not.toHaveBeenCalled();
      expect(currentPath()).toBe("/");
      expect(sessionStorage.getItem("pendingScrollHash")).toBeNull();
    });

    it("Work from /blogs sets pendingScrollHash to #works and navigates to /", () => {
      const { spies } = renderFooterAt("/blogs");
      fireEvent.click(within(footerNav()).getByText("Work"));
      expect(sessionStorage.getItem("pendingScrollHash")).toBe("#works");
      expect(currentPath()).toBe("/");
      expect(spies.works).not.toHaveBeenCalled();
    });

    it("Contact on / scrolls directly to #contact with no sessionStorage write", () => {
      const { spies } = renderFooterAt("/");
      fireEvent.click(within(footerNav()).getByText("Contact"));
      expect(spies.contact).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "smooth" })
      );
      expect(currentPath()).toBe("/");
      expect(sessionStorage.getItem("pendingScrollHash")).toBeNull();
    });

    it("Contact from /blogs sets pendingScrollHash to #contact and navigates to /", () => {
      const { spies } = renderFooterAt("/blogs");
      fireEvent.click(within(footerNav()).getByText("Contact"));
      expect(sessionStorage.getItem("pendingScrollHash")).toBe("#contact");
      expect(currentPath()).toBe("/");
      expect(spies.contact).not.toHaveBeenCalled();
    });

    it("Blogs click from a scrolled /blog/:id page calls window.scrollTo(0, 0) and navigates to /blogs (architect correction C)", () => {
      renderFooterAt("/blog/1");
      fireEvent.click(within(footerNav()).getByText("Blogs"));
      expect(scrollToMock).toHaveBeenCalledWith(0, 0);
      expect(currentPath()).toBe("/blogs");
    });
  });

  describe("back-to-top", () => {
    it("has a Back to top button that scrolls to top and does not change the route", () => {
      renderFooterAt("/blogs");
      const button = screen.getByRole("button", { name: /back to top/i });
      fireEvent.click(button);
      expect(scrollToMock).toHaveBeenCalledWith(
        expect.objectContaining({ top: 0, behavior: "smooth" })
      );
      expect(currentPath()).toBe("/blogs");
    });

    it("back-to-top button is a 44px hit area", () => {
      renderFooterAt("/");
      const button = screen.getByRole("button", { name: /back to top/i });
      expect(button.className).toContain("w-11");
      expect(button.className).toContain("h-11");
    });
  });

  describe("reduced motion", () => {
    it("with prefers-reduced-motion: reduce, scrolling uses behaviour 'auto' instead of 'smooth'", () => {
      const originalMatchMedia = window.matchMedia;
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: query === "(prefers-reduced-motion: reduce)",
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });
      try {
        const { spies } = renderFooterAt("/");
        fireEvent.click(
          screen.getByRole("button", { name: /injamul\.hoque/i })
        );
        expect(spies.home).toHaveBeenCalledWith(
          expect.objectContaining({ behavior: "auto" })
        );
        fireEvent.click(
          screen.getByRole("button", { name: /back to top/i })
        );
        expect(scrollToMock).toHaveBeenCalledWith(
          expect.objectContaining({ top: 0, behavior: "auto" })
        );
      } finally {
        Object.defineProperty(window, "matchMedia", {
          configurable: true,
          writable: true,
          value: originalMatchMedia,
        });
      }
    });
  });

  describe("copyright", () => {
    it("shows the current year dynamically and INJAMUL HOQUE", () => {
      renderFooterAt("/");
      const footer = screen.getByRole("contentinfo");
      expect(footer.textContent).toContain(
        `© ${new Date().getFullYear()}`
      );
      expect(footer.textContent).toContain("INJAMUL HOQUE");
    });
  });

  describe("forbidden content", () => {
    it("has no 'Back to Blogs' / 'Back to Home' link anywhere in the footer", () => {
      renderFooterAt("/blog/1");
      const footer = screen.getByRole("contentinfo");
      expect(
        within(footer).queryByText(/back to blogs|back to home/i)
      ).toBeNull();
      const backLinks = within(footer)
        .queryAllByRole("link")
        .filter((link) =>
          /^back/i.test(
            link.getAttribute("aria-label") ?? link.textContent ?? ""
          )
        );
      expect(backLinks).toHaveLength(0);
    });
  });

  describe("responsive / layout (jsdom-level)", () => {
    it("inner grid stacks on mobile and uses a grid at md and up (footer root itself is not a grid)", () => {
      renderFooterAt("/");
      const footer = screen.getByRole("contentinfo");
      expect(footer.className).not.toContain("grid-cols-1");
      expect(footer.className).not.toMatch(/md:grid-cols-/);
      const grid = footer.querySelector(".grid");
      expect(grid).not.toBeNull();
      expect(grid?.className).toContain("grid-cols-1");
      expect(grid?.className).toMatch(/md:grid-cols-/);
    });

    it("social icon links are 44px hit areas", () => {
      renderFooterAt("/");
      for (const name of [
        "GitHub (opens in new tab)",
        "LinkedIn (opens in new tab)",
        "X (Twitter) (opens in new tab)",
      ]) {
        const link = screen.getByRole("link", { name });
        expect(link.className).toContain("w-11");
        expect(link.className).toContain("h-11");
      }
    });
  });

  describe("accessibility attributes", () => {
    it("back-to-top icon is aria-hidden", () => {
      renderFooterAt("/");
      const button = screen.getByRole("button", { name: /back to top/i });
      expect(button.querySelector("svg")?.getAttribute("aria-hidden")).toBe(
        "true"
      );
    });

    it("every interactive element in the footer has a visible focus indicator", () => {
      renderFooterAt("/");
      const footer = screen.getByRole("contentinfo");
      const controls = Array.from(footer.querySelectorAll("a, button"));
      expect(controls.length).toBeGreaterThan(0);
      for (const el of controls) {
        expect(el.className).toContain("focus-visible");
      }
    });
  });
});
