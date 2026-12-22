import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { setPageMeta, injectSchema, breadcrumbSchema, blogPath } from '@/lib/seo';
import { Calendar, ArrowRight, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useBlogPosts } from '@/hooks/useBlogPosts';
import { SERVICE_LINKS } from '@/lib/internalLinks';

export default function BlogList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const { data: blogPosts, isLoading, isError } = useBlogPosts();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  useEffect(() => {
    setPageMeta({
      title: 'Blog | Injamul Hoque — Web Development, SEO & AI Articles',
      desc: 'Articles by Injamul Hoque about SEO, digital marketing, education, and technology — practical insights, guides, and stories from real project work.',
      path: '/blogs',
      image: '/images/blog/seo.png',
    });
  }, []);

  useEffect(() => {
    const cleanups = [
      injectSchema('breadcrumb-schema', breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blogs' },
      ])),
    ];
    if (blogPosts?.length) cleanups.push(injectSchema('blog-itemlist-schema', {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Articles by Injamul Hoque',
      itemListElement: blogPosts.map((post, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `https://www.iaminjamul.com${blogPath(post)}`,
        name: post.title,
      })),
    }));
    return () => cleanups.forEach((fn) => fn());
  }, [blogPosts]);

  // Get unique categories from live data
  const categories = blogPosts
    ? ['All', ...Array.from(new Set(blogPosts.map((post) => post.category)))]
    : ['All'];

  // Filter blogs based on search and category
  const filteredBlogs = (blogPosts ?? []).filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <span className="section-badge mb-4 inline-block">Blog</span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              All <span className="gradient-text">Articles</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Insights, guides, and stories about digital marketing, education, and technology
            </p>
          </div>

          {/* Search and Filter */}
          <div className="mb-12 flex flex-col md:flex-row gap-4 max-w-4xl mx-auto">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(category)}
                  className="whitespace-nowrap min-h-[44px]"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="flex justify-center items-center py-24 min-h-[640px]">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-muted-foreground">Loading latest articles...</p>
              </div>
            </div>
          )}

          {/* Error state */}
          {isError && (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg mb-4">
                Unable to load articles right now.
              </p>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          )}

          {/* Blog Grid */}
          {!isLoading && !isError && filteredBlogs.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredBlogs.map((post, index) => (
                <article
                  key={post.id}
                  className="card-hover bg-card rounded-2xl overflow-hidden border border-border/50 group animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Image */}
                  <div className="relative h-48 aspect-[16/9] overflow-hidden bg-muted">
                    <img
                      src={post.image}
                      alt={`${post.title} — cover image`}
                      width={640} height={360} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="section-badge text-xs">{post.category}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-3">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(post.date)}</span>
                    </div>
                    <h2 className="text-xl font-semibold mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                      <Link to={blogPath(post)}>{post.title}</Link>
                    </h2>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{post.readTime}</span>
                      <Link
                        to={blogPath(post)}
                        aria-label={`Read more: ${post.title}`}
                        className="px-2 py-2 min-h-[44px] inline-flex items-center text-primary hover:text-primary/80 group/btn"
                      >
                        Read More{' '}
                        <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Internal-link hub: articles -> services + contact */}
          <div className="mt-16 pt-10 border-t border-border text-center">
            <h2 className="text-xl font-bold mb-3">Work with Injamul Hoque</h2>
            <p className="text-muted-foreground mb-5">
              Web Developer, SEO and AI Expert serving businesses across Saudi Arabia.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {SERVICE_LINKS.map((service) => (
                <Link key={service.path} to={service.path} className="px-4 py-2 border border-border rounded-full text-sm font-medium hover:border-primary hover:text-primary transition-colors">
                  {service.label}
                </Link>
              ))}
              <Link to="/contact" className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                Start a project
              </Link>
            </div>
          </div>

          {/* Empty / no results state */}
          {!isLoading && !isError && filteredBlogs.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg mb-4">No articles found</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
