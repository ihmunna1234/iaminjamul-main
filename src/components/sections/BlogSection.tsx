import { Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBlogPosts } from '@/hooks/useBlogPosts';
import { blogPath } from '@/lib/seo';

export function BlogSection() {
  const { data: blogPosts, isLoading, isError } = useBlogPosts();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const displayedPosts = blogPosts?.slice(0, 3) ?? [];

  return (
    <section id="blog" className="py-14 bg-white text-[#121212] border-t border-black/5 relative overflow-hidden">
      <div className="container-narrow">
        
        {/* Section Header */}
        <div className="text-center mb-16 animate-fade-in">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#FF5733]/25 text-[#C93A1E] bg-[#FF5733]/5 mb-4">
            Blog
          </span>
          <h2 className="text-3xl md:text-5xl font-bold flex flex-col items-center justify-center gap-1">
            <span className="font-serif font-medium text-[#121212] italic">Latest</span>
            <span className="font-sans font-black uppercase tracking-tight text-[#C93A1E]">Articles</span>
          </h2>
          <p className="text-[#666666] text-sm md:text-base max-w-xl mx-auto mt-4 font-sans leading-relaxed">
            AI-powered insights on trending topics in tech, SEO, and digital marketing
          </p>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 text-[#C93A1E] animate-spin" />
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="text-center py-12">
            <p className="text-[#666666] text-sm">Unable to load posts. Please try again later.</p>
          </div>
        )}

        {/* Blog Grid */}
        {!isLoading && !isError && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedPosts.map((post, index) => (
              <article
                key={post.id}
                className="group bg-[#F9F9F7] border border-black/5 hover:border-[#FF5733]/30 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-md animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div>
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden bg-black/5 border-b border-black/5">
                    <img
                      src={post.image}
                      alt={`${post.title} — cover image`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#FF5733]/30 text-[#C93A1E] bg-white/90 backdrop-blur-sm">
                        {post.category}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-[#595959] text-[10px] font-mono mb-3">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDate(post.date)}</span>
                    </div>
                    <h3 className="text-lg font-bold mb-3 text-[#121212] group-hover:text-[#C93A1E] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-[#666666] text-xs md:text-sm leading-relaxed mb-4 line-clamp-2 font-sans">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <Link
                    to={blogPath(post)}
                    aria-label={`Read more: ${post.title}`}
                    className="text-[#C93A1E] hover:text-[#A93218] font-bold uppercase tracking-wider text-xs inline-flex items-center gap-1.5 group/btn"
                  >
                    Read More
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* View All Button */}
        <div className="text-center mt-16">
          <Link
            to="/blogs"
            className="rounded-xl bg-[#121212] hover:bg-[#C93A1E] text-white font-bold uppercase tracking-wider px-6 py-4 inline-flex items-center justify-center gap-1.5 transition-all text-xs shadow-sm mx-auto"
          >
            See All Blogs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
