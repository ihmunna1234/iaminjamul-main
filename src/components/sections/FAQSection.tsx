import { MessageCircle } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
const FaqPhoto = '/gallery/faq-photo-0RudnkrF.jpg';

const faqs = [
  {
    question: 'May I see your work samples?',
    answer:
      'Yes, absolutely! You can view my portfolio in the Experience section above, or I can provide direct links to live projects upon request. I have worked on various web development, SEO, and digital marketing projects.',
  },
  {
    question: 'What are your rates?',
    answer:
      'My rates vary depending on the project scope and complexity. For web development, I offer packages starting from $28 for static sites and $48 for WordPress development. For ongoing SEO or consulting work, I offer hourly and monthly retainer options.',
  },
  {
    question: 'How do you prefer to communicate?',
    answer:
      'I am flexible with communication. I typically use WhatsApp for quick updates, email for detailed discussions, and video calls for project kickoffs and reviews. I adapt to whatever works best for you.',
  },
  {
    question: 'What is your typical project timeline?',
    answer:
      'Project timelines depend on complexity. A simple landing page takes 3-5 days, while a full website can take 2-4 weeks. I always provide a clear timeline estimate before starting any project.',
  },
  {
    question: 'Do you offer ongoing support?',
    answer:
      'Yes! I offer post-project support packages including website maintenance, SEO monitoring, and content updates. We can discuss a support plan that fits your needs after project completion.',
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="py-16 md:py-24 bg-white text-ink relative overflow-hidden">
      <div className="container-narrow">
        <div className="grid lg:grid-cols-2 gap-12 items-start">

          {/* Left side - Image with chat prompt */}
          <div className="relative">
            <div className="bg-paper border border-ink/10 p-4 md:p-6 relative overflow-hidden">
              <div className="aspect-square max-w-sm mx-auto relative">
                <img
                  src={FaqPhoto}
                  alt="Consultant"
                  className="w-full h-full object-cover rounded-2xl"
                />

                {/* Chat bubble */}
                <div className="hidden lg:block absolute top-4 right-0 translate-x-8 max-w-[220px]">
                  <div className="bg-white text-ink border border-ink/10 p-4">
                    <p className="text-xs text-mute font-medium mb-1">
                      Need help?
                    </p>
                    <p className="text-xs font-bold leading-normal">
                      Let&rsquo;s chat about your project!
                    </p>
                  </div>
                  <div className="flex justify-end mt-2">
                    <a
                      href="https://wa.me/966582822130"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Chat on WhatsApp"
                      className="w-12 h-12 bg-signal-ink hover:bg-signal rounded-md flex items-center justify-center transition-colors"
                    >
                      <MessageCircle className="w-5 h-5 text-white" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - FAQ */}
          <div>
            <h2 className="section-title mb-8">Frequently asked questions</h2>

            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-paper border border-ink/10 px-6 data-[state=open]:border-ink transition-colors duration-200"
                >
                  <AccordionTrigger className="text-left text-sm md:text-base font-bold hover:no-underline py-4 text-ink hover:text-signal-ink transition-colors">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-mute text-xs md:text-sm font-sans leading-relaxed pb-4">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

        </div>
      </div>
    </section>
  );
}
