import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { Calendar, Clock, Share2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AuthorBlock } from '@/components/AuthorBlock';
import { useBlogPost, useBlogPosts } from '@/hooks/useBlogPosts';
import { setPageMeta, injectSchema, breadcrumbSchema, faqSchema, blogPath, metaDescription } from '@/lib/seo';
import { relevantServiceFor, otherServices, extractFaqs, parseInlineLinks } from '@/lib/internalLinks';

/** Render guide text with markdown-style [anchor](url) links as real links. */
function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInlineLinks(text).map((segment, i) =>
        segment.type === 'text' ? (
          <span key={i}>{segment.text}</span>
        ) : segment.external ? (
          <a key={i} href={segment.href} target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:underline">
            {segment.text}
          </a>
        ) : (
          <Link key={i} to={segment.href} className="text-primary font-medium hover:underline">
            {segment.text}
          </Link>
        )
      )}
    </>
  );
}

export default function BlogPost() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: post, isLoading, isError } = useBlogPost(id);
  const { data: allPosts } = useBlogPosts();

  // Scroll to top when post changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (!post || !id) return;
    const path = blogPath(post);
    // Legacy UUID/id URL: move to the canonical slug URL without a reload.
    if (path !== `/blog/${id}`) navigate(path, { replace: true });
    setPageMeta({ title: `${post.title} | Injamul Hoque`, desc: post.excerpt, path, image: post.image, type: 'article', publishedTime: post.date, modifiedTime: post.dateModified || post.date });
    const cleanups = [
      injectSchema('blogposting-schema', {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: metaDescription(post.excerpt),
        image: post.image.startsWith('http') ? post.image : `https://www.iaminjamul.com${post.image}`,
        datePublished: post.date,
        dateModified: post.dateModified || post.date,
        author: { '@id': 'https://www.iaminjamul.com/#person' },
        publisher: { '@id': 'https://www.iaminjamul.com/#organization' },
        mainEntityOfPage: `https://www.iaminjamul.com${blogPath(post)}`,
        articleSection: post.category,
        keywords: post.tags.join(', '),
      }),
      injectSchema('breadcrumb-schema', breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blogs' },
        { name: post.title, path: blogPath(post) },
      ])),
    ];
    // FAQPage schema only when the guide visibly contains FAQs.
    const faqs = extractFaqs(post.content);
    if (faqs.length) cleanups.push(injectSchema('faq-schema', faqSchema(faqs)));
    return () => cleanups.forEach((fn) => fn());
  }, [post, id, navigate]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.title,
          text: post?.excerpt,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  // ── Loading State ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-muted-foreground">Loading article...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Error / Not Found State ─────────────────────────────────────
  if (isError || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold mb-4">Blog Post Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The blog post you're looking for doesn't exist.
          </p>
        </div>
        <Footer />
      </div>
    );
  }

  // Related posts: same category, excluding current
  const relatedPosts = (allPosts ?? [])
    .filter((p) => p.id !== id && p.category === post.category)
    .slice(0, 2);

  // ── Full Article ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Category Badge */}
          <div className="mb-6">
            <span className="section-badge">{post.category}</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
            {post.title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-6 mb-8 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(post.date)}</span>
            </div>
            {post.dateModified && post.dateModified > post.date && (
              <span>Updated {formatDate(post.dateModified)}</span>
            )}
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{post.readTime}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleShare} className="gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>

          {/* Featured Image */}
          <div className="relative h-[400px] rounded-2xl overflow-hidden mb-12">
            <img
              src={post.image}
              alt={`${post.title} — cover image`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Author */}
          <div className="flex items-center gap-4 mb-12 pb-8 border-b border-border">
            <img
              src="/gallery/profile-photo-CKHWKAEt.jpg"
              alt={`${post.author} — ${post.authorRole}`}
              width={48}
              height={48}
              loading="lazy"
              className="w-12 h-12 rounded-full object-cover border border-border"
            />
            <div>
              <p className="font-semibold">{post.author}</p>
              <p className="text-sm text-muted-foreground">{post.authorRole} · Saudi Arabia</p>
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-lg prose-slate dark:prose-invert max-w-none">
            {post.content.map((section, index) => (
              <div key={index} className="mb-8">
                {section.type === 'paragraph' && (
                  <p className="text-foreground/90 leading-relaxed mb-6"><InlineText text={section.text ?? ''} /></p>
                )}
                {section.type === 'heading' && (
                  <h2 className="text-2xl font-bold mb-4 mt-8">{section.text}</h2>
                )}
                {section.type === 'list' && (
                  <ul className="list-disc pl-6 mb-6 space-y-2">
                    {section.items?.map((item, i) => (
                      <li key={i} className="text-foreground/90"><InlineText text={item} /></li>
                    ))}
                  </ul>
                )}
                {section.type === 'quote' && (
                  <blockquote className="border-l-4 border-primary pl-6 italic my-8 text-lg text-muted-foreground">
                    {section.text}
                  </blockquote>
                )}
                {section.type === 'faq' && (
                  <dl className="space-y-6">
                    {extractFaqs([section]).map((faq) => (
                      <div key={faq.q}>
                        <dt className="font-semibold text-foreground mb-1">{faq.q}</dt>
                        <dd className="text-foreground/90 leading-relaxed">{faq.a}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ))}
          </div>

          {/* Author/entity block: photo, role, Saudi Arabia, profile links */}
          <div className="mt-12">
            <AuthorBlock />
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-border">
              <h3 className="text-sm font-semibold mb-4 text-muted-foreground uppercase">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Internal-link hub: relevant service first, then the rest + contact */}
          {(() => {
            const primary = relevantServiceFor(post);
            return (
              <div className="mt-12 pt-8 border-t border-border">
                <h2 className="text-xl font-bold mb-4">Work with Injamul Hoque</h2>
                <p className="text-muted-foreground mb-4">
                  Serving businesses across Saudi Arabia. For this topic, start with my{' '}
                  <Link to={primary.path} className="text-primary font-medium hover:underline">{primary.anchor}</Link>
                  {' '}— or{' '}
                  <Link to="/contact" className="text-primary font-medium hover:underline">start a project</Link>
                  {' '}and tell me about your website and goals.
                </p>
                <div className="flex flex-wrap gap-3">
                  {otherServices(primary).map((service) => (
                    <Link key={service.path} to={service.path} className="px-4 py-2 border border-border rounded-full text-sm font-medium">{service.label}</Link>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Related Posts */}
          {relatedPosts.length > 0 && (
            <div className="mt-16 pt-12 border-t border-border">
              <h2 className="text-2xl font-bold mb-8">Related Articles</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {relatedPosts.map((relatedPost) => (
                  <Link key={relatedPost.id} to={blogPath(relatedPost)} className="group">
                    <div className="card-hover bg-card rounded-xl overflow-hidden border border-border/50">
                      <div className="relative h-32 overflow-hidden">
                        <img
                          src={relatedPost.image}
                          alt={`${relatedPost.title} — cover image`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="p-4">
                        <span className="text-xs text-primary">{relatedPost.category}</span>
                        <h3 className="font-semibold mt-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {relatedPost.title}
                        </h3>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      <Footer />
    </div>
  );
}
