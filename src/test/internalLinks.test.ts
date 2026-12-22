import { describe, it, expect } from 'vitest';
import {
  SERVICE_LINKS,
  relevantServiceFor,
  otherServices,
  extractFaqs,
  parseInlineLinks,
} from '@/lib/internalLinks';

describe('internal-link hub (Month 3 #4)', () => {
  it('maps each blog category to its relevant service page', () => {
    expect(relevantServiceFor({ category: 'SEO' }).path).toBe('/seo-services-saudi-arabia');
    expect(relevantServiceFor({ category: 'Web Development' }).path).toBe('/web-development-saudi-arabia');
    expect(relevantServiceFor({ category: 'Technology' }).path).toBe('/ai-expert-saudi-arabia');
    expect(relevantServiceFor({ category: 'Marketing' }).path).toBe('/seo-services-saudi-arabia');
  });

  it('falls back to topic keywords for unknown categories', () => {
    expect(relevantServiceFor({ category: 'News', title: 'AI automation for shops' }).path)
      .toBe('/ai-expert-saudi-arabia');
    expect(relevantServiceFor({ category: 'News', title: 'WordPress website tips' }).path)
      .toBe('/web-development-saudi-arabia');
  });

  it('never duplicates the primary service in secondary links', () => {
    for (const service of SERVICE_LINKS) {
      const others = otherServices(service);
      expect(others).toHaveLength(2);
      expect(others.map((s) => s.path)).not.toContain(service.path);
    }
  });

  it('uses descriptive anchors, not bare keywords or "click here"', () => {
    for (const service of SERVICE_LINKS) {
      expect(service.anchor).toContain('Saudi Arabia');
      expect(service.anchor.toLowerCase()).not.toContain('click here');
    }
  });
});

describe('guide FAQ extraction (Month 3 #2)', () => {
  it('extracts valid FAQ pairs and ignores malformed items', () => {
    const faqs = extractFaqs([
      { type: 'paragraph', text: 'Intro' },
      {
        type: 'faq',
        items: [
          'What changed? | A direct answer with enough detail.',
          'Not a question | Some answer text here.',
          'Missing separator entirely',
        ],
      },
    ]);
    expect(faqs).toEqual([{ q: 'What changed?', a: 'A direct answer with enough detail.' }]);
  });

  it('returns no FAQs for older posts without a faq section', () => {
    expect(extractFaqs([{ type: 'paragraph', text: 'Old post' }])).toEqual([]);
    expect(extractFaqs(undefined)).toEqual([]);
  });
});

describe('inline guide links', () => {
  it('parses internal and external markdown-style links', () => {
    const segments = parseInlineLinks(
      'See [SEO services in Saudi Arabia](/seo-services-saudi-arabia) and [the source](https://example.com/story).'
    );
    expect(segments).toContainEqual({
      type: 'link',
      text: 'SEO services in Saudi Arabia',
      href: '/seo-services-saudi-arabia',
      external: false,
    });
    expect(segments).toContainEqual({
      type: 'link',
      text: 'the source',
      href: 'https://example.com/story',
      external: true,
    });
  });

  it('never linkifies unsafe schemes', () => {
    const segments = parseInlineLinks('[bad](javascript:alert(1)) and [old](http://example.com)');
    expect(segments.every((s) => s.type === 'text')).toBe(true);
  });
});
