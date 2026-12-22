/**
 * trends.ts — Fetches trending topics from NewsAPI
 *
 * Gets the top headlines in technology, business, and general news,
 * then filters them to topics relevant to the portfolio niche:
 * SEO, web development, digital marketing, education, technology.
 *
 * NO evergreen fallback topics: the old fixed fallback list was the
 * main source of duplicate posts — every run without a working
 * NEWS_API_KEY re-covered the same 6 topics (AI-SEO, freelancing…).
 * When fresh news is unavailable this returns [] and the agent
 * skips the run instead of posting a repeat.
 */

import { isNearDuplicateTitle } from "./similarity.js";

export interface TrendingTopic {
  title: string;
  description: string;
  source: string;
  category: string;
  /** Original article URL, cited in the post's Sources section. */
  url?: string;
}

// Maps niche keywords → blog category
const NICHE_CATEGORIES: Record<string, string> = {
  seo: 'SEO',
  'search engine': 'SEO',
  google: 'SEO',
  'web development': 'Web Development',
  'web design': 'Web Development',
  javascript: 'Web Development',
  react: 'Web Development',
  frontend: 'Web Development',
  website: 'Web Development',
  'artificial intelligence': 'Technology',
  'machine learning': 'Technology',
  ai: 'Technology',
  chatgpt: 'Technology',
  'digital marketing': 'Marketing',
  'social media': 'Marketing',
  marketing: 'Marketing',
  'e-commerce': 'Marketing',
  ecommerce: 'Marketing',
  education: 'Education',
  university: 'Education',
  student: 'Education',
  freelance: 'Freelancing',
  startup: 'Business',
  business: 'Business',
};

function detectCategory(text: string): string {
  const lower = text.toLowerCase();
  for (const [keyword, category] of Object.entries(NICHE_CATEGORIES)) {
    if (lower.includes(keyword)) return category;
  }
  return 'Technology'; // default
}

function isRelevant(text: string): boolean {
  const lower = text.toLowerCase();
  const relevantKeywords = [
    'seo', 'web', 'digital', 'marketing', 'ai', 'tech', 'software',
    'education', 'google', 'social media', 'startup', 'business',
    'freelance', 'developer', 'design', 'content', 'online',
  ];
  return relevantKeywords.some((kw) => lower.includes(kw));
}

export async function fetchTrendingTopics(count = 3): Promise<TrendingTopic[]> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    console.warn(
      '⚠️  NEWS_API_KEY not set — no fresh topics, agent will skip this run (no fallback repeats)'
    );
    return [];
  }

  try {
    // Fetch from multiple NewsAPI categories
    const categories = ['technology', 'business', 'general'];
    const allArticles: Array<{ title: string; description: string; url?: string; source: { name: string } }> = [];

    for (const cat of categories) {
      const url = `https://newsapi.org/v2/top-headlines?category=${cat}&language=en&pageSize=20&apiKey=${apiKey}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`NewsAPI error: ${res.statusText}`);
      const data = await res.json() as { articles: typeof allArticles };
      allArticles.push(...data.articles);
    }

    // Filter to niche-relevant articles and deduplicate by topic —
    // the same story from different categories/sources, even with a
    // reworded headline, is kept only once.
    const relevant: TrendingTopic[] = [];

    for (const article of allArticles) {
      if (!article.title || !article.description) continue;
      if (
        relevant.some((topic) =>
          isNearDuplicateTitle(topic.title, article.title)
        )
      ) {
        continue;
      }

      const fullText = `${article.title} ${article.description}`;
      if (!isRelevant(fullText)) continue;

      relevant.push({
        title: article.title,
        description: article.description,
        source: article.source?.name || 'News',
        category: detectCategory(fullText),
        url: article.url,
      });

      if (relevant.length >= count) break;
    }

    // Never pad with evergreen topics: fewer fresh stories is fine,
    // repeating an old topic is not. The caller skips the run when
    // there are not enough fresh stories for a digest.
    return relevant.slice(0, count);
  } catch (err) {
    console.error('❌ Failed to fetch trends:', err);
    console.log('📋 No fresh topics — agent will skip this run instead of repeating old topics.');
    return [];
  }
}
