/**
 * useBlogPosts.ts — React Query hooks for blog data
 *
 * Fetches blog posts from Supabase if configured,
 * falls back to static blogData.ts if Supabase is not set up.
 */

import { useQuery } from '@tanstack/react-query';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { blogPosts as staticBlogPosts, type BlogPost } from '@/data/blogData';
import { cleanSlug } from '@/lib/seo';

// ─── Supabase row → BlogPost mapper ─────────────────────────────────────────
function mapRow(row: Record<string, unknown>): BlogPost {
  const date = String(row.published_at).split('T')[0];
  return {
    id: String(row.id),
    slug: typeof row.slug === 'string' && /^[a-z0-9-]+$/.test(row.slug) ? cleanSlug(row.slug) : undefined,
    dateModified: String(row.updated_at || row.published_at).split('T')[0],
    title: String(row.title),
    excerpt: String(row.excerpt),
    date,
    category: String(row.category),
    image: String(row.image),
    author: String(row.author),
    authorRole: String(row.author_role),
    readTime: String(row.read_time),
    tags: Array.isArray(row.tags) ? row.tags as string[] : [],
    content: Array.isArray(row.content) ? row.content as BlogPost['content'] : [],
  };
}

// ─── Fetch all posts ─────────────────────────────────────────────────────────
async function fetchAllPosts(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured || !supabase) {
    return staticBlogPosts;
  }

  // List view only: skip the heavy `content` column for every post.
  const { data, error } = await supabase
    .from('blog_posts')
    .select('id,slug,title,excerpt,published_at,updated_at,category,image,author,author_role,read_time,tags')
    .order('published_at', { ascending: false });

  if (error) {
    console.warn('⚠️ Supabase fetch failed, using static fallback:', error.message);
    return staticBlogPosts;
  }

  // If Supabase has no posts yet, fall back to static data
  if (!data || data.length === 0) {
    return staticBlogPosts;
  }

  // Hide placeholder rows that were never finished (DB row itself is untouched)
  const supabasePosts = data.map(mapRow).filter((p) => p.title.trim() !== 'Your New Blog Title Here');
  // Static posts are real published articles too — merge them in so /blogs
  // lists every post. Supabase wins on slug/id/title clash.
  const seen = new Set(supabasePosts.flatMap((x) => [x.slug, x.id, x.title.toLowerCase()]).filter(Boolean));
  const extra = staticBlogPosts.filter((x) => ![x.slug, x.id, x.title.toLowerCase()].some((k) => k && seen.has(k)));
  return [...supabasePosts, ...extra].sort((a, b) => b.date.localeCompare(a.date));
}

// ─── Fetch single post by id ─────────────────────────────────────────────────
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function fetchPostById(id: string): Promise<BlogPost | null> {
  // Accept the keyword slug (canonical) and the legacy UUID/numeric id.
  const staticMatch = staticBlogPosts.find((p) => p.id === id || p.slug === id) ?? null;
  if (!isSupabaseConfigured || !supabase) return staticMatch;

  const column = UUID_RE.test(id) ? 'id' : 'slug';
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq(column, id)
    .maybeSingle();

  if (!error && data) return mapRow(data as Record<string, unknown>);

  // Clean canonical slug: the stored slug may still carry the blog agent's
  // numeric timestamp suffix (clean-slug -> stored-slug-<timestamp>).
  if (column === 'slug' && /^[a-z0-9-]+$/.test(id)) {
    const { data: rows } = await supabase
      .from('blog_posts')
      .select('*')
      .like('slug', `${id}-%`)
      .limit(5);
    const match = (rows ?? []).find(
      (r) => typeof r.slug === 'string' && cleanSlug(r.slug) === id,
    );
    if (match) return mapRow(match as Record<string, unknown>);
  }
  return staticMatch;
}

// ─── React Query hooks ───────────────────────────────────────────────────────

/** Hook to fetch all blog posts (with Supabase + static fallback) */
export function useBlogPosts() {
  return useQuery({
    queryKey: ['blog-posts'],
    queryFn: fetchAllPosts,
    // Render instantly from bundled posts; Supabase data replaces them when it arrives.
    // (Before this, /blogs showed a spinner until the Supabase round-trip finished.)
    placeholderData: staticBlogPosts,
    staleTime: 5 * 60 * 1000,    // 5 minutes — don't refetch too often
    gcTime: 30 * 60 * 1000,      // Keep in cache for 30 minutes
    retry: 1,
  });
}

/** Hook to fetch a single blog post by id */
export function useBlogPost(id: string | undefined) {
  return useQuery({
    queryKey: ['blog-post', id],
    queryFn: () => (id ? fetchPostById(id) : null),
    enabled: Boolean(id),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}

/** Indicates whether the app is using live Supabase data or static fallback */
export { isSupabaseConfigured };
