/**
 * Hero mobile left-alignment tests (TDD RED — written before implementation).
 *
 * User request (7 Dec 2026, phone screenshot): on mobile the whole hero
 * block is centred — "HELLO, I'M", "Injamul Hoque", "And I'm a Web
 * Developer", the intro paragraph and the social icon row. All of it must
 * start from the left edge on small screens.
 *
 * Scope: mobile (base) alignment only. Desktop (lg:) is already
 * left-aligned and must stay exactly as it is. No text content, colours,
 * or stats section changes.
 */
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { HeroSection } from "@/components/sections/HeroSection";

function renderHero() {
  return render(<HeroSection />);
}

afterEach(() => {
  cleanup();
});

describe("HeroSection — mobile left alignment", () => {
  it("text column is left-aligned at the base (mobile) breakpoint, not centred", () => {
    renderHero();
    const heading = screen.getByRole("heading", { name: /Injamul Hoque Web Developer & SEO Services Saudi Arabia/ });
    const column = heading.closest("div");
    expect(column).not.toBeNull();
    expect(column?.className).toContain("text-left");
    expect(column?.className).not.toContain("text-center");
  });

  it("text column keeps its lg:text-left desktop class", () => {
    renderHero();
    const heading = screen.getByRole("heading", { name: /Injamul Hoque Web Developer & SEO Services Saudi Arabia/ });
    const column = heading.closest("div");
    expect(column?.className).toContain("lg:text-left");
  });

  it("profession line is left-aligned on mobile (justify-start, no justify-center)", () => {
    renderHero();
    const line = screen.getByText("And I'm a").closest("p");
    expect(line).not.toBeNull();
    expect(line?.className).toContain("justify-start");
    expect(line?.className).not.toContain("justify-center");
    expect(line?.className).toContain("lg:justify-start");
  });

  it("intro paragraph is not centred with mx-auto on mobile", () => {
    renderHero();
    const para = screen.getByText(/Web developer in Saudi Arabia offering SEO services/);
    expect(para.className).not.toContain("mx-auto");
    expect(para.className).toContain("lg:mx-0");
  });

  it("social icon row starts from the left on mobile (justify-start, no justify-center)", () => {
    renderHero();
    const github = screen.getByRole("link", { name: "GitHub" });
    const row = github.closest("div");
    expect(row).not.toBeNull();
    expect(row?.className).toContain("justify-start");
    expect(row?.className).not.toContain("justify-center");
    expect(row?.className).toContain("lg:justify-start");
  });

  it("CTA row starts from the left on mobile (justify-start, no justify-center)", () => {
    renderHero();
    const cta = screen.getByRole("link", { name: "Contact Me" });
    const row = cta.closest("div");
    expect(row).not.toBeNull();
    expect(row?.className).toContain("justify-start");
    expect(row?.className).not.toContain("justify-center");
    expect(row?.className).toContain("lg:justify-start");
  });
});

describe("HeroSection — content unchanged", () => {
  it("keeps the greeting, name, profession line and intro text", () => {
    renderHero();
    expect(screen.getByText("Hello, I'm")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Injamul Hoque Web Developer & SEO Services Saudi Arabia/ })
    ).toBeInTheDocument();
    expect(screen.getByText("And I'm a")).toBeInTheDocument();
    expect(screen.getByText("Web Developer")).toBeInTheDocument();
    expect(
      screen.getByText(/Web developer in Saudi Arabia offering SEO services/)
    ).toBeInTheDocument();
  });

  it("keeps all five social links with the exact URLs", () => {
    renderHero();
    const expected: Array<[string, string]> = [
      ["GitHub", "https://github.com/ihmunna1234"],
      ["LinkedIn", "https://www.linkedin.com/in/injamul-hoque-164988224"],
      ["X (Twitter)", "https://x.com/ihmunna212"],
      [
        "Facebook",
        "https://www.facebook.com/profile.php?id=100068977550578",
      ],
      ["Instagram", "https://www.instagram.com/ihmunna212/"],
    ];
    for (const [name, href] of expected) {
      expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(
        href
      );
    }
  });

  it("keeps the Contact Me button and the four stats", () => {
    renderHero();
    expect(
      screen.getByRole("link", { name: "Contact Me" })
    ).toBeInTheDocument();
    for (const value of ["7+", "100+", "10+", "50+"]) {
      expect(screen.getByText(value)).toBeInTheDocument();
    }
    expect(screen.getByText("Years of experience")).toBeInTheDocument();
    expect(screen.getByText("Projects completed")).toBeInTheDocument();
    expect(screen.getByText("Technologies mastered")).toBeInTheDocument();
    expect(screen.getByText("Satisfied Clients")).toBeInTheDocument();
  });
});
