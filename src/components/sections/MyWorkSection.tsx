import { useState } from 'react';
import { Globe, TrendingUp, Code, Palette } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  category: 'Website' | 'SEO' | 'Web App' | 'E-commerce';
  image?: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  metrics?: {
    label: string;
    value: string;
  }[];
}

const projects: Project[] = [
  {
    id: '1',
    title: 'E-Commerce Platform',
    description: 'A full-featured e-commerce website with payment integration, product management, and user authentication.',
    category: 'E-commerce',
    image: 'https://images.unsplash.com/photo-1557821552-17105176677c?w=600&h=400&fit=crop',
    tags: ['React', 'Node.js', 'MongoDB', 'Stripe'],
    liveUrl: undefined,
    githubUrl: undefined,
  },
  {
    id: '2',
    title: 'SEO Campaign - Tech Startup',
    description: 'Increased organic traffic by 250% through comprehensive SEO strategy, keyword optimization, and content marketing.',
    category: 'SEO',
    tags: ['SEO', 'Google Analytics', 'Content Strategy', 'Link Building'],
    metrics: [
      { label: 'Traffic Increase', value: '+250%' },
      { label: 'Keyword Rankings', value: '45+ Top 10' },
      { label: 'Domain Authority', value: '+18' },
    ],
  },
  {
    id: '3',
    title: 'Corporate Portfolio Website',
    description: 'Modern, responsive portfolio website with smooth animations, contact forms, and blog integration.',
    category: 'Website',
    image: 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&h=400&fit=crop',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    liveUrl: undefined,
    githubUrl: undefined,
  },
  {
    id: '4',
    title: 'SaaS Dashboard',
    description: 'Feature-rich admin dashboard with real-time analytics, user management, and data visualization.',
    category: 'Web App',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop',
    tags: ['React', 'Next.js', 'PostgreSQL', 'Chart.js'],
    liveUrl: undefined,
    githubUrl: undefined,
  },
  {
    id: '5',
    title: 'Local Business SEO',
    description: 'Local SEO optimization for a restaurant chain, resulting in increased foot traffic and online orders.',
    category: 'SEO',
    tags: ['Local SEO', 'Google My Business', 'Citations', 'Reviews'],
    metrics: [
      { label: 'Local Rankings', value: 'Top 3' },
      { label: 'Online Orders', value: '+180%' },
      { label: 'Foot Traffic', value: '+65%' },
    ],
  },
  {
    id: '6',
    title: 'Real Estate Platform',
    description: 'Property listing website with advanced search filters, virtual tours, and agent management system.',
    category: 'Website',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&h=400&fit=crop',
    tags: ['React', 'Firebase', 'Maps API', 'Image Gallery'],
    liveUrl: '#',
  },
];

const categories = ['All', 'Website', 'SEO', 'Web App', 'E-commerce'];

export function MyWorkSection() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProjects = selectedCategory === 'All'
    ? projects
    : projects.filter(project => project.category === selectedCategory);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Website':
        return <Globe className="w-4 h-4" />;
      case 'SEO':
        return <TrendingUp className="w-4 h-4" />;
      case 'Web App':
        return <Code className="w-4 h-4" />;
      case 'E-commerce':
        return <Palette className="w-4 h-4" />;
      default:
        return <Globe className="w-4 h-4" />;
    }
  };

  return (
    <section id="works" className="py-16 md:py-24 bg-white text-ink relative overflow-hidden">
      <div className="container-narrow">

        {/* Section Header */}
        <div className="text-left mb-10">
          <h2 className="section-title">Work</h2>
          <p className="text-mute text-sm md:text-base max-w-[62ch] mt-4 font-sans leading-relaxed">
            Explore my latest projects and successful campaigns
          </p>
        </div>

        {/* Category Filter — plain text buttons, ink underline for the active one */}
        <div className="flex flex-wrap justify-start gap-x-6 gap-y-2 mb-12">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isActive}
                className={`flex items-center gap-2 py-1 text-sm font-medium transition-colors border-b-2 ${
                  isActive
                    ? 'border-signal text-ink'
                    : 'border-transparent text-mute hover:text-ink'
                }`}
              >
                {category !== 'All' && getCategoryIcon(category)}
                {category}
              </button>
            );
          })}
        </div>

        {/* Project index — flat rows, no cards */}
        <div>
          {filteredProjects.map((project, index) => (
            <article
              key={project.id}
              className={`flex flex-col sm:flex-row gap-5 sm:gap-8 py-8 ${index > 0 ? 'border-t border-ink/10' : ''}`}
            >
              {/* Thumbnail at the row's left (desktop) */}
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full sm:w-44 md:w-56 shrink-0 aspect-[3/2] object-cover rounded-2xl"
                />
              ) : (
                <div className="w-full sm:w-44 md:w-56 shrink-0 aspect-[3/2] rounded-2xl bg-paper border border-ink/10 flex items-center justify-center text-mute">
                  {getCategoryIcon(project.category)}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-sm text-mute mb-1">{project.category}</p>
                <h3 className="font-display text-xl font-bold mb-2 text-ink">
                  {project.title}
                </h3>
                <p className="text-mute text-sm md:text-base mb-4 leading-relaxed max-w-[62ch]">
                  {project.description}
                </p>

                {/* Metrics (for SEO projects) — values in Measure green */}
                {project.metrics && project.metrics.length > 0 && (
                  <div className="flex flex-wrap gap-x-8 gap-y-2 mb-4">
                    {project.metrics.map((metric, idx) => (
                      <div key={idx}>
                        <p className="font-display text-xl font-extrabold text-measure">{metric.value}</p>
                        <p className="text-xs text-mute">{metric.label}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tags — plain text, comma separated */}
                <p className="text-sm text-mute mb-4">
                  {project.tags.join(', ')}
                </p>

                {/* Action Links — plain text links, underline on hover */}
                {(project.liveUrl || project.githubUrl) && (
                  <div className="flex gap-6">
                    {project.liveUrl && (
                      <button
                        className="text-sm font-medium text-ink underline-offset-4 hover:underline hover:text-signal-ink transition-colors"
                        onClick={() => window.open(project.liveUrl, '_blank')}
                      >
                        View Live
                      </button>
                    )}
                    {project.githubUrl && (
                      <button
                        className="text-sm font-medium text-ink underline-offset-4 hover:underline hover:text-signal-ink transition-colors"
                        onClick={() => window.open(project.githubUrl, '_blank')}
                      >
                        Code
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="py-20">
            <p className="text-mute text-base mb-4">
              No projects found in this category yet.
            </p>
            <button
              className="text-sm font-medium text-ink underline-offset-4 hover:underline hover:text-signal-ink transition-colors"
              onClick={() => setSelectedCategory('All')}
            >
              View all projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
