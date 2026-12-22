/**
 * storage.ts — Saves generated blog posts to Supabase
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { GeneratedBlogPost } from './writer.js';

function createSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export { createSlug };

async function ensureBucket(supabase: SupabaseClient, bucketName: string) {
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b: { name: string }) => b.name === bucketName);
  if (!exists) {
    console.log(`  📦 Creating public storage bucket: "${bucketName}"`);
    await supabase.storage.createBucket(bucketName, { public: true });
  }
}

export async function saveBlogPost(post: GeneratedBlogPost): Promise<string> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set');
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Deterministic slug (NO timestamp): a duplicate title produces the
  // same slug, so the database rejects a repeat instead of silently
  // publishing the same post again under a fresh URL.
  const slug = createSlug(post.title);

  let finalImageUrl = post.image;

  if (post.imageBuffer) {
    console.log(`  ☁️  Uploading generated image to Supabase Storage...`);
    await ensureBucket(supabase, 'blog-images');

    const filePath = `${slug}.png`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('blog-images')
      .upload(filePath, post.imageBuffer, { contentType: 'image/png', upsert: true });

    if (uploadError) {
      console.error(`  ❌ Failed to upload image: ${uploadError.message}`);
    } else {
      const { data: publicUrlData } = supabase.storage.from('blog-images').getPublicUrl(filePath);
      finalImageUrl = publicUrlData.publicUrl;
      console.log(`  ✅ Image uploaded: ${finalImageUrl}`);
    }
  }

  const { data, error } = await supabase
    .from('blog_posts')
    .insert({
      title: post.title,
      slug,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      tags: post.tags,
      image: finalImageUrl,
      author: post.author,
      author_role: post.authorRole,
      read_time: post.readTime,
      // Published + updated dates together (guide-quality rule): the site
      // shows "Updated <date>" whenever updated_at later moves ahead.
      published_at: post.updatedAt,
      updated_at: post.updatedAt,
    })
    .select('id')
    .single();

  if (error) throw new Error(`Supabase insert error: ${error.message}`);

  return data.id as string;
}

export async function getRecentPostTitles(limit = 10): Promise<string[]> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) return [];

  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data } = await supabase
    .from('blog_posts')
    .select('title')
    .order('published_at', { ascending: false })
    .limit(limit);

  return (data || []).map((row: { title: string }) => row.title);
}

// Headings that are structural, not story titles (compared case-insensitively)
const STORY_HEADING_BLOCKLIST = new Set(["the bottom line", "key takeaways"]);

/**
 * Every topic covered by posts from the last `days` days: post titles
 * plus story headings inside digest content, across ALL categories —
 * not just today's digests. The old today-only check let the same
 * topic return the next day, which built the duplicate clusters
 * (AI-SEO x4, freelancing x5). Returns [] when Supabase is not
 * configured (same convention as getRecentPostTitles).
 */
export async function getRecentCoveredStories(days = 90): Promise<string[]> {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) return [];

  const supabase = createClient(supabaseUrl, supabaseKey);

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const { data } = await supabase
    .from("blog_posts")
    .select("title, content")
    .gte("published_at", since.toISOString())
    .order("published_at", { ascending: false })
    .limit(500);

  if (!data) return [];

  const titles: string[] = [];
  for (const row of data as Array<{ title?: string; content: unknown }>) {
    if (typeof row.title === "string" && row.title) titles.push(row.title);
    if (!Array.isArray(row.content)) continue;
    for (const section of row.content as Array<{
      type?: string;
      text?: string;
    }>) {
      if (
        section.type === "heading" &&
        section.text &&
        !STORY_HEADING_BLOCKLIST.has(section.text.toLowerCase())
      ) {
        titles.push(section.text);
      }
    }
  }
  return titles;
}

/** Backwards-compatible alias: covered stories, now over 90 days. */
export async function getTodayDigestStories(): Promise<string[]> {
  return getRecentCoveredStories(90);
}
