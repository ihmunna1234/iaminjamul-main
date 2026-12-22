import { Bot, TrendingUp, Search, Code } from 'lucide-react';
import { ScrollReveal } from '../animations/ScrollReveal';
import { AnimatedHeading } from '../animations/AnimatedHeading';
import { motion } from 'framer-motion';
import { AuthorBlock } from '../AuthorBlock';

const skills = [
  {
    icon: Bot,
    title: 'AI Expert',
    description: 'AI SEO/AEO, AI automation, and practical AI tools that help businesses get found in AI answers and work faster.',
    percentage: 90,
  },
  {
    icon: TrendingUp,
    title: 'Digital Growth',
    description: 'Data-led growth strategy combining websites, search visibility, and AI to turn visitors into enquiries and sales.',
    percentage: 85,
  },
  {
    icon: Search,
    title: 'SEO Services Saudi Arabia',
    description: 'SEO services in Saudi Arabia: technical SEO, local SEO, AI SEO/AEO, content optimization, and link building.',
    percentage: 88,
  },
  {
    icon: Code,
    title: 'Web Developer Saudi Arabia',
    description: 'Web development in Saudi Arabia: modern, responsive React, TypeScript, and WordPress websites.',
    percentage: 82,
  },
];

export function AboutSection() {
  return (
    <section id="about" className="py-14 bg-white text-[#121212] border-t border-black/5 relative overflow-hidden">
      <div className="container-narrow">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <ScrollReveal delay={0.1}>
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#FF5733]/25 text-[#C93A1E] bg-[#FF5733]/5 mb-4 font-sans">
              About Me
            </span>
          </ScrollReveal>
          <AnimatedHeading delay={0.2}>
            <h2 className="text-3xl md:text-5xl font-bold flex flex-col items-center justify-center gap-1">
              <span className="font-serif font-medium text-[#121212] italic">Know More</span>
              <span className="font-sans font-black uppercase tracking-tight text-[#C93A1E]">About Me</span>
            </h2>
          </AnimatedHeading>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 md:gap-8 mb-16 max-w-3xl mx-auto w-full">
          {[
            { value: '7+', label: 'Years of Experience' },
            { value: '10+', label: 'Projects Delivered' },
            { value: 'Saudi Arabia', label: 'Serving clients nationwide' }
          ].map((stat, i) => (
            <ScrollReveal key={stat.label} delay={0.3 + i * 0.1}>
              <div className="bg-[#F9F9F7] border border-black/5 hover:border-[#FF5733]/30 rounded-2xl p-5 sm:p-6 text-center w-full min-w-0 transition-all duration-300 shadow-sm hover:shadow-md">
                <p className="text-3xl md:text-5xl font-black text-[#C93A1E] mb-2 font-sans break-words leading-tight">{stat.value}</p>
                <p className="text-[#666666] text-xs md:text-sm font-medium">{stat.label}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* About Content */}
        <ScrollReveal delay={0.4} className="max-w-3xl mx-auto text-center mb-10">
          <p className="text-[#666666] text-base md:text-lg leading-relaxed font-sans">
            I am a Web Developer, SEO and AI Expert. I combine fast, modern websites with technical
            SEO, AI SEO/AEO, and practical AI automation so businesses across Saudi Arabia get found on
            Google and in AI answers — and turn that visibility into enquiries, bookings, and sales.
          </p>
        </ScrollReveal>

        {/* Author/entity block: photo, role, Saudi Arabia, profile links */}
        <ScrollReveal delay={0.45} className="max-w-3xl mx-auto mb-20">
          <AuthorBlock />
        </ScrollReveal>

        {/* Skills Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {skills.map((skill, index) => (
            <ScrollReveal
              key={skill.title}
              delay={0.2 + index * 0.1}
            >
              <div className="bg-white border border-black/5 hover:border-[#FF5733]/30 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:-translate-y-1 h-full shadow-sm">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#FF5733]/10 border border-[#FF5733]/20 flex items-center justify-center mb-5">
                    <skill.icon className="w-6 h-6 text-[#C93A1E]" />
                  </div>
                  <h3 className="text-lg font-bold mb-2 text-[#121212]">{skill.title}</h3>
                  <p className="text-[#666666] text-xs md:text-sm mb-6 leading-relaxed">
                    {skill.description}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="mt-auto pt-4 border-t border-black/5">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-[#595959]">Proficiency</span>
                    <span className="font-semibold text-[#C93A1E]">{skill.percentage}%</span>
                  </div>
                  <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-[#FF5733] to-[#FF8b73] rounded-full"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.percentage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: 0.5 + index * 0.1, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
}
