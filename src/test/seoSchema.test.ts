import { describe, it, expect, beforeEach } from "vitest";
import { injectSchema, faqSchema } from "@/lib/seo";

const blocks = () =>
  Array.from(document.querySelectorAll('script[type="application/ld+json"]'));

describe("injectSchema", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
  });

  it("replaces a prerendered block of the same @type instead of duplicating it", () => {
    const pre = document.createElement("script");
    pre.type = "application/ld+json";
    pre.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [] });
    document.head.appendChild(pre);

    injectSchema("service-faq-schema", faqSchema([{ q: "Q?", a: "A." }]));

    expect(blocks()).toHaveLength(1);
    expect(blocks()[0].id).toBe("service-faq-schema");
  });

  it("never touches the @graph entity block", () => {
    const graph = document.createElement("script");
    graph.type = "application/ld+json";
    graph.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "Person" }] });
    document.head.appendChild(graph);

    const cleanup = injectSchema("breadcrumb-schema", { "@type": "BreadcrumbList", itemListElement: [] });
    expect(blocks()).toHaveLength(2);
    cleanup();
    expect(blocks()).toHaveLength(1);
  });
});
