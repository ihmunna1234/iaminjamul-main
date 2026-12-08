import { useState } from 'react';
import { Send, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ContactSection() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

      if (!accessKey) {
        console.warn('⚠️ Web3Forms access key not configured. Please add VITE_WEB3FORMS_ACCESS_KEY to your .env file.');
      }

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          from_name: 'Portfolio Contact Form',
          replyto: formData.email,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({
          title: 'Message Sent!',
          description: "Thank you for reaching out. I'll get back to you soon.",
        });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        throw new Error('Form submission failed');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again or contact me directly via email.',
        variant: 'destructive',
      });
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappNumber = '966582822130';
  const whatsappMessage = encodeURIComponent("Hi Injamul! I'd like to discuss a project with you.");

  const inputClass =
    'h-12 w-full bg-paper border border-ink/10 text-ink placeholder:text-mute/60 rounded-md px-4 text-sm focus:outline-none focus:ring-2 focus:ring-signal focus:border-signal transition-all';

  return (
    <section id="contact" className="py-16 md:py-24 bg-white text-ink relative overflow-hidden">
      <div className="container-narrow">

        {/* Section Header */}
        <div className="text-left mb-12">
          <h2 className="section-title">Let&rsquo;s work together</h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-ink mb-4 font-sans">Get in touch</h3>
              <p className="text-mute text-sm md:text-base leading-relaxed mb-8 font-sans max-w-md">
                Have a project in mind or want to discuss potential opportunities?
                Feel free to reach out. I&rsquo;m always open to new ideas and collaborations.
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-ink flex items-center justify-center">
                    <Mail className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-mute font-medium">Email</p>
                    <a href="mailto:ihmunna1234@gmail.com" className="font-bold text-sm text-ink underline-offset-4 hover:underline hover:text-signal-ink transition-colors block">
                      ihmunna1234@gmail.com
                    </a>
                    <a href="mailto:ihmunna212@gmail.com" className="font-bold text-sm text-ink underline-offset-4 hover:underline hover:text-signal-ink transition-colors block">
                      ihmunna212@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-ink flex items-center justify-center">
                    <Phone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-mute font-medium">Phone</p>
                    <a href="tel:+966582822130" className="font-bold text-sm text-ink underline-offset-4 hover:underline hover:text-signal-ink transition-colors">
                      +966 582 822 130
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-ink flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-mute font-medium">Location</p>
                    <p className="font-bold text-sm text-ink">Makkah, Saudi Arabia</p>
                  </div>
                </div>
              </div>
            </div>

            {/* WhatsApp Button */}
            <div className="mt-10 lg:mt-0">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-md bg-signal-ink hover:bg-signal text-white font-medium px-6 py-4 items-center justify-center gap-2 transition-colors text-sm w-full sm:w-auto"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <form onSubmit={handleSubmit} className="bg-white border border-ink/10 p-6 md:p-8">
              <div className="grid gap-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-xs text-mute font-medium mb-2">
                      Your name
                    </label>
                    <input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      required
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-xs text-mute font-medium mb-2">
                      Your email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-xs text-mute font-medium mb-2">
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Project Inquiry"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs text-mute font-medium mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell me about your project..."
                    required
                    rows={5}
                    className="w-full bg-paper border border-ink/10 text-ink placeholder:text-mute/60 rounded-md p-4 text-sm focus:outline-none focus:ring-2 focus:ring-signal focus:border-signal transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-md bg-ink hover:bg-signal-ink text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                  {!isSubmitting && <Send className="w-3.5 h-3.5" />}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </section>
  );
}
