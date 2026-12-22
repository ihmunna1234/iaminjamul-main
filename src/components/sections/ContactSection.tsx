import { useState } from 'react';
import { Send, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type FieldName = 'name' | 'email' | 'subject' | 'message';

const LIMITS: Record<FieldName, number> = {
  name: 100,
  email: 254,
  subject: 150,
  message: 5000,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBMIT_TIMEOUT_MS = 15000;

export function ContactSection() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<Record<FieldName, string>>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  // Honeypot: real visitors never see or fill this; bots usually do.
  const [botcheck, setBotcheck] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name as FieldName] ? { ...prev, [name]: undefined } : prev));
  };

  const validate = (values: Record<FieldName, string>) => {
    const next: Partial<Record<FieldName, string>> = {};
    if (values.name.length < 2) next.name = 'Please enter your name.';
    else if (values.name.length > LIMITS.name) next.name = `Name must be ${LIMITS.name} characters or fewer.`;
    if (!EMAIL_RE.test(values.email)) next.email = 'Please enter a valid email address.';
    else if (values.email.length > LIMITS.email) next.email = `Email must be ${LIMITS.email} characters or fewer.`;
    if (values.subject.length < 3) next.subject = 'Please add a short subject.';
    else if (values.subject.length > LIMITS.subject) next.subject = `Subject must be ${LIMITS.subject} characters or fewer.`;
    if (values.message.length < 10) next.message = 'Please write a message of at least 10 characters.';
    else if (values.message.length > LIMITS.message) next.message = `Message must be ${LIMITS.message} characters or fewer.`;
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    // Silently drop bot submissions that filled the honeypot.
    if (botcheck.trim() !== '') {
      setFormData({ name: '', email: '', subject: '', message: '' });
      setBotcheck('');
      toast({
        title: 'Message Sent!',
        description: "Thank you for reaching out. I'll get back to you soon.",
      });
      return;
    }

    const values: Record<FieldName, string> = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstInvalid = (Object.keys(nextErrors) as FieldName[])[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      // Block instead of POSTing a keyless request that can only fail.
      console.error('Web3Forms access key not configured (VITE_WEB3FORMS_ACCESS_KEY).');
      setFormError(
        'The contact form is not configured right now, so your message was not sent. Please email me directly at ihmunna1234@gmail.com.'
      );
      toast({
        title: 'Form unavailable',
        description: 'Please email me directly at ihmunna1234@gmail.com.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          name: values.name,
          email: values.email,
          subject: values.subject,
          message: values.message,
          botcheck: false,
          from_name: 'Portfolio Contact Form',
          replyto: values.email,
        }),
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result?.success) {
        toast({
          title: 'Message Sent!',
          description: "Thank you for reaching out. I'll get back to you soon.",
        });
        setFormData({ name: '', email: '', subject: '', message: '' });
        setErrors({});
      } else {
        throw new Error('Form submission failed');
      }
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === 'AbortError';
      setFormError(
        timedOut
          ? 'Sending timed out. Please check your connection and try again, or email me directly at ihmunna1234@gmail.com.'
          : 'Failed to send your message. Please try again, or email me directly at ihmunna1234@gmail.com.'
      );
      toast({
        title: 'Error',
        description: timedOut
          ? 'Sending timed out. Please try again or contact me directly via email.'
          : 'Failed to send message. Please try again or contact me directly via email.',
        variant: 'destructive',
      });
      console.error('Form submission error:', error);
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  const whatsappNumber = '966582822130';
  const whatsappMessage = encodeURIComponent("Hi Injamul! I'd like to discuss a project with you.");

  return (
    <section id="contact" className="py-14 bg-[#F9F9F7] text-[#121212] border-t border-black/5 relative overflow-hidden">
      <div className="container-narrow">
        
        {/* Section Header */}
        <div className="text-center mb-16 animate-fade-in">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#FF5733]/25 text-[#C93A1E] bg-[#FF5733]/5 mb-4">
            Contact
          </span>
          <h2 className="text-3xl md:text-5xl font-bold flex flex-col items-center justify-center gap-1">
            <span className="font-serif font-medium text-[#121212] italic">Let's</span>
            <span className="font-sans font-black uppercase tracking-tight text-[#C93A1E]">Work Together</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="animate-fade-in-left flex flex-col justify-between" style={{ animationDelay: '0.2s' }}>
            <div>
              <h3 className="text-xl font-bold uppercase tracking-wide text-[#121212] mb-4 font-sans">Get In Touch</h3>
              <p className="text-[#666666] text-sm md:text-base leading-relaxed mb-8 font-sans max-w-md">
                Have a project in mind or want to discuss potential opportunities? 
                Feel free to reach out. I'm always open to new ideas and collaborations.
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#FF5733]/10 border border-[#FF5733]/20 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-[#C93A1E]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[#595959] uppercase font-semibold tracking-wide">Email</p>
                    <a href="mailto:ihmunna1234@gmail.com" className="font-bold text-sm text-[#121212] hover:text-[#C93A1E] transition-colors block">
                      ihmunna1234@gmail.com
                    </a>
                    <a href="mailto:ihmunna212@gmail.com" className="font-bold text-sm text-[#121212] hover:text-[#C93A1E] transition-colors block">
                      ihmunna212@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#FF5733]/10 border border-[#FF5733]/20 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-[#C93A1E]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[#595959] uppercase font-semibold tracking-wide">Phone</p>
                    <a href="tel:+966582822130" className="font-bold text-sm text-[#121212] hover:text-[#C93A1E] transition-colors">
                      +966 582 822 130
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#FF5733]/10 border border-[#FF5733]/20 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-[#C93A1E]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-[#595959] uppercase font-semibold tracking-wide">Location</p>
                    <p className="font-bold text-sm text-[#121212]">Makkah, Saudi Arabia</p>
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
                className="inline-flex rounded-xl bg-[#C93A1E] hover:bg-[#A93218] text-white font-bold uppercase tracking-wider px-6 py-4 items-center justify-center gap-1.5 transition-all text-xs shadow-sm w-full sm:w-auto"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="animate-fade-in-right" style={{ animationDelay: '0.4s' }}>
            <form onSubmit={handleSubmit} noValidate className="relative bg-white border border-black/5 rounded-3xl p-6 md:p-8 shadow-sm">
              {/* Honeypot: hidden from people, catches naive bots */}
              <div aria-hidden="true" className="absolute h-0 w-0 overflow-hidden opacity-0">
                <input
                  type="text"
                  name="botcheck"
                  value={botcheck}
                  onChange={(e) => setBotcheck(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <div className="grid gap-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-[10px] text-[#595959] uppercase font-semibold tracking-wide mb-2">
                      Your Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      autoComplete="name" maxLength={LIMITS.name}
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      required
                      className="h-12 w-full bg-[#F9F9F7] border border-black/5 text-[#121212] placeholder-[#666666]/30 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#C93A1E] focus:border-[#C93A1E] transition-all"
                    />
                    {errors.name && (
                      <p id="name-error" role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
                        {errors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-[10px] text-[#595959] uppercase font-semibold tracking-wide mb-2">
                      Your Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      autoComplete="email" inputMode="email" maxLength={LIMITS.email}
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      required
                      className="h-12 w-full bg-[#F9F9F7] border border-black/5 text-[#121212] placeholder-[#666666]/30 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#C93A1E] focus:border-[#C93A1E] transition-all"
                    />
                    {errors.email && (
                      <p id="email-error" role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-[10px] text-[#595959] uppercase font-semibold tracking-wide mb-2">
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    autoComplete="off" maxLength={LIMITS.subject}
                    aria-invalid={errors.subject ? true : undefined}
                    aria-describedby={errors.subject ? "subject-error" : undefined}
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Project Inquiry"
                    required
                    className="h-12 w-full bg-[#F9F9F7] border border-black/5 text-[#121212] placeholder-[#666666]/30 rounded-xl px-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#C93A1E] focus:border-[#C93A1E] transition-all"
                  />
                  {errors.subject && (
                    <p id="subject-error" role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="message" className="block text-[10px] text-[#595959] uppercase font-semibold tracking-wide mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    autoComplete="off" maxLength={LIMITS.message}
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={errors.message ? "message-error" : undefined}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell me about your project..."
                    required
                    rows={5}
                    className="w-full bg-[#F9F9F7] border border-black/5 text-[#121212] placeholder-[#666666]/30 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#C93A1E] focus:border-[#C93A1E] transition-all resize-none"
                  />
                  {errors.message && (
                    <p id="message-error" role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
                      {errors.message}
                    </p>
                  )}
                </div>

                {formError && (
                  <p role="alert" className="rounded-xl border border-[#B42318]/30 bg-[#B42318]/5 px-4 py-3 text-xs font-medium leading-relaxed text-[#B42318]">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="w-full py-4 rounded-xl bg-[#121212] hover:bg-[#C93A1E] disabled:cursor-not-allowed disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm"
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
