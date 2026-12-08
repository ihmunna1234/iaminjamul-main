import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBlogPosts } from '@/hooks/useBlogPosts';

export function BlogSection() {
  const navigate = useNavigate();
  const { data: blogPosts, isLoading, isError } = useBlogPosts();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleBlogClick = (id: string) => {
    navigate(`/blog/${id}`);
  };

  const displayedPosts = blogPosts?.slice(0, 3) ?? [];

  return (
    <section id="blog" className="py-16 md:py-24 bg-paper text-ink relative overflow-hidden">
      <div className="container-narrow">

        {/* Section Header */}
        <div className="text-left mb-12">
          <h2 className="section-title">Latest articles</h2>
          <p className="text-mute text-sm md:text-base max-w-[62ch] mt-4 font-sans leading-relaxed">
            AI-powered insights on trending topics in tech, SEO, and digital marketing
          </p>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 text-measure animate-spin" />
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="py-12">
            <p className="text-mute text-sm">Unable to load posts. Please try again later.</p>
          </div>
        )}

        {/* Blog index — horizontal rows, no cards */}
        {!isLoading && !isError && (
          <div>
            {displayedPosts.map((post, index) => (
              <article
                key={post.id}
                className={`flex flex-col sm:flex-row gap-5 sm:gap-8 py-8 cursor-pointer group ${index > 0 ? 'border-t border-ink/10' : ''}`}
                onClick={() => handleBlogClick(post.id)}
              >
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full sm:w-44 md:w-56 shrink-0 aspect-[3/2] object-cover rounded-2xl"
                />
                <div className="min-w-0">
                  <p className="text-sm text-mute mb-1">{post.category}</p>
                  <h3 className="font-display text-xl font-bold mb-2 text-ink group-hover:text-signal-ink transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-mute text-sm md:text-base leading-relaxed mb-3 max-w-[62ch]">
                    {post.excerpt}
                  </p>
                  <p className="text-sm text-mute mb-4">
                    {formatDate(post.date)}
                  </p>
                  <button
                    className="p-0 bg-transparent border-none text-signal-ink font-medium text-sm underline-offset-4 hover:underline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBlogClick(post.id);
                    }}
                  >
                    Read more
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* See All Blogs — left-aligned Ink button */}
        <div className="text-left mt-12">
          <button
            onClick={() => navigate('/blogs')}
            className="rounded-md bg-ink hover:bg-signal-ink text-white font-medium px-6 py-3 border-none transition-colors text-sm"
          >
            See all blogs
          </button>
        </div>
      </div>
    </section>
  );
}
