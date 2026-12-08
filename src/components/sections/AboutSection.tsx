import { TrendingUp, GraduationCap, Search, Code } from 'lucide-react';

const skills = [
  {
    icon: TrendingUp,
    title: 'Sales',
    description: 'Expert in B2B and B2C sales strategies, client relationship management, and achieving targets.',
    percentage: 90,
  },
  {
    icon: GraduationCap,
    title: 'Education Consulting',
    description: 'Helping students achieve their academic goals with personalized guidance and career counseling.',
    percentage: 85,
  },
  {
    icon: Search,
    title: 'SEO',
    description: 'Driving organic growth through technical SEO, content optimization, and link building strategies.',
    percentage: 88,
  },
  {
    icon: Code,
    title: 'Web Development',
    description: 'Building modern, responsive websites using React, TypeScript, and cutting-edge technologies.',
    percentage: 82,
  },
];

export function AboutSection() {
  return (
    <section id="about" className="py-16 md:py-24 bg-white text-ink relative overflow-hidden">
      <div className="container-narrow">

        {/* Section Header */}
        <div className="text-left mb-12">
          <h2 className="section-title">About</h2>
        </div>

        {/* Stats Row — flat, numbers in Measure green (results) */}
        <div className="flex flex-wrap justify-start gap-10 md:gap-14 mb-12">
          {[
            { value: '7+', label: 'Years of Experience' },
            { value: '100+', label: 'Projects Completed' },
            { value: '50+', label: 'Happy Clients' }
          ].map((stat) => (
            <div key={stat.label} className="min-w-[140px]">
              <p className="font-display text-4xl md:text-5xl font-extrabold text-measure mb-2">{stat.value}</p>
              <p className="text-mute text-xs md:text-sm font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* About Content */}
        <div className="max-w-[62ch] mb-16">
          <p className="text-mute text-base md:text-lg leading-relaxed font-sans">
            As a versatile professional, I bring a unique combination of skills in sales, education consulting,
            SEO, and web development. With over 7 years of experience across these domains, I excel in
            creating value-driven solutions that help businesses grow and individuals achieve their goals.
            My passion lies in turning ideas into functional and aesthetically pleasing digital experiences.
          </p>
        </div>

        {/* Skills Grid — flat panels, 2px ink top rule, no shadow, no radius */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {skills.map((skill) => (
            <div key={skill.title} className="flat-panel pt-6 flex flex-col justify-between h-full">
              <div>
                <div className="w-12 h-12 bg-ink flex items-center justify-center mb-5">
                  <skill.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-display text-xl font-bold mb-2 text-ink">{skill.title}</h3>
                <p className="text-mute text-xs md:text-sm mb-6 leading-relaxed">
                  {skill.description}
                </p>
              </div>

              {/* Proficiency bar — solid Measure green */}
              <div className="mt-auto pt-4 border-t border-ink/10">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-mute">Proficiency</span>
                  <span className="font-display font-bold text-ink">{skill.percentage}%</span>
                </div>
                <div className="h-1.5 bg-ink/10 overflow-hidden">
                  <div
                    className="h-full bg-measure"
                    style={{ width: `${skill.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
