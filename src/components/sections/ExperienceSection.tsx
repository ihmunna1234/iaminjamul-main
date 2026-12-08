const experiences = [
  {
    title: 'Sales Officer',
    company: 'Abul Khair Group',
    duration: '2021 - 2024',
    description: 'Leading B2C sales initiatives and managing key client relationships. Achieved 150% of annual sales targets through strategic account management and new client acquisition.',
  },
  {
    title: 'Education Consultant',
    company: 'A4 Admission Chittagong',
    duration: '2024 - 2025',
    description: 'Provided comprehensive guidance to students seeking higher education opportunities abroad. Successfully helped 200+ students achieve their academic goals.',
  },
  {
    title: 'SEO Expert',
    company: 'Injamul Hoque',
    duration: '2020 - Present',
    description: 'Developed and executed SEO strategies for multiple clients. Increased organic traffic by an average of 180% within 6 months for client websites.',
  },
  {
    title: 'Web Developer',
    company: 'Injamul Hoque',
    duration: '2019 - Present',
    description: 'Built responsive web applications using modern technologies. Delivered 10+ projects including e-commerce platforms, corporate websites, and web applications.',
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="py-16 md:py-24 bg-paper text-ink relative overflow-hidden">
      <div className="container-narrow">

        {/* Section Header */}
        <div className="text-left mb-12">
          <h2 className="section-title">My professional journey</h2>
        </div>

        {/* Experience index — flat rows, left-aligned, no cards */}
        <div className="max-w-4xl">
          {experiences.map((exp, i) => (
            <div
              key={exp.title}
              className={`py-8 ${i > 0 ? 'border-t border-ink/10' : ''}`}
            >
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-1">
                <h3 className="font-display text-xl font-bold text-ink">{exp.title}</h3>
                <span className="text-sm text-mute">{exp.duration}</span>
              </div>
              <p className="text-ink font-semibold text-sm mb-3">{exp.company}</p>
              <p className="text-mute text-sm md:text-base leading-relaxed font-sans max-w-[62ch]">
                {exp.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
