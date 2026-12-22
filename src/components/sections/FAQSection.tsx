import { useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { injectSchema, faqSchema } from '@/lib/seo';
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
      'Yes, absolutely! You can view my portfolio in the Experience section above, or I can provide direct links to live projects upon request. I have worked on various web development, SEO, and AI projects.',
  },
  {
    question: 'What AI services do you offer?',
    answer:
      'As an AI Expert, I help businesses appear in AI answers with AI SEO/AEO — answer-first content, schema, and llms.txt — and add practical AI automation and AI-powered features to websites so teams save time and customers get faster answers.',
  },
  {
    question: 'What are your rates?',
    answer:
      'My rates vary depending on the project scope and complexity. I quote each project by scope after a short review of your goals, pages, and timeline. For ongoing SEO, AI, or consulting work, I offer hourly and monthly retainer options.',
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
      'Yes! I offer post-project support packages including website maintenance, SEO monitoring, AI updates, and content updates. We can discuss a support plan that fits your needs after project completion.',
  },
];

export function FAQSection() {
  // Schema mirrors the visible FAQs below; cleanup removes it on SPA
  // navigation so the homepage FAQPage never leaks onto other pages.
  useEffect(
    () => injectSchema('home-faq-schema', faqSchema(faqs.map((f) => ({ q: f.question, a: f.answer })))),
    [],
  );
  return (
    <section id="faq" className="py-14 bg-white text-[#121212] border-t border-black/5 relative overflow-hidden">
      <div className="container-narrow">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left side - Image with chat prompt */}
          <div className="relative">
            <div className="bg-[#F9F9F7] border border-black/5 rounded-3xl p-4 md:p-6 relative overflow-hidden">
              <div className="aspect-square max-w-sm mx-auto relative">
                <img
                  src={FaqPhoto}
                  alt="Injamul Hoque, Web Developer, SEO and AI Expert in Saudi Arabia"
                  className="w-full h-full object-cover rounded-2xl filter contrast-[1.02]"
                />
                
                {/* Chat bubble */}
                <div className="hidden lg:block absolute top-4 right-0 translate-x-8 max-w-[220px]">
                  <div className="bg-white text-[#121212] border border-black/5 rounded-2xl p-4 shadow-md">
                    <p className="text-[10px] text-[#595959] uppercase font-semibold mb-1">
                      Need help?
                    </p>
                    <p className="text-xs font-bold leading-normal">
                      Let's chat about your project!
                    </p>
                  </div>
                  <div className="flex justify-end mt-2">
                    <a
                      href="https://wa.me/966582822130"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-12 h-12 bg-[#C93A1E] hover:bg-[#A93218] rounded-2xl flex items-center justify-center shadow-sm hover:scale-105 transition-all"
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
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#FF5733]/25 text-[#C93A1E] bg-[#FF5733]/5 mb-4">
              FAQ
            </span>
            <h2 className="text-3xl md:text-5xl font-bold flex flex-col gap-1 mb-8">
              <span className="font-serif font-medium text-[#121212] italic">Frequently Asked</span>
              <span className="font-sans font-black uppercase tracking-tight text-[#C93A1E]">Questions</span>
            </h2>

            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-[#F9F9F7] rounded-2xl border border-black/5 px-6 data-[state=open]:border-[#FF5733]/30 transition-all duration-200"
                >
                  <AccordionTrigger className="text-left text-sm md:text-base font-bold hover:no-underline py-4 text-[#121212] hover:text-[#C93A1E] transition-colors">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-[#666666] text-xs md:text-sm font-sans leading-relaxed pb-4">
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
