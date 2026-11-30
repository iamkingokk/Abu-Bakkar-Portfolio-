import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  Mail,
  MapPin,
  Calendar,
  Send,
  CheckCircle2,
  Copy,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import { Reveal } from '../common/Reveal';

export const ContactSection: React.FC = () => {
  const { data, submitContactMessage } = usePortfolio();
  const { personal } = data;

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'Project Inquiry',
    subject: '',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (personal.email) {
      navigator.clipboard.writeText(personal.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitting(true);
    try {
      await submitContactMessage(formData);
      setIsSuccess(true);
      setFormData({
        name: '',
        email: '',
        category: 'Project Inquiry',
        subject: '',
        message: '',
      });
      setTimeout(() => setIsSuccess(false), 6000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="snap-start scroll-mt-14 py-16 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#d8e2f1]/20 dark:bg-white/[0.015] relative transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal variant="fade-up" className="max-w-2xl mb-9 sm:mb-14 space-y-2 sm:space-y-3">
          <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
            Contact
          </p>
          <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
            Let's start a conversation.
          </h2>
          <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
            Have a project in mind, a role to discuss, or simply want to connect? Reach out by email or send a message directly.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Contact Direct Channels (Email Only — Never Phone) */}
          <Reveal variant="fade-up" delay={0.05} className="lg:col-span-5 space-y-4">
            <div className="glass-card rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-7 space-y-4 sm:space-y-5">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em]">
                  Direct Channels
                </h3>
                <p className="text-xs text-[#52525b] dark:text-[#a1a1a6] leading-relaxed">
                  Reach out directly via email or schedule a conversation.
                </p>
              </div>

              <div className="space-y-3">
                {/* Email */}
                {personal.email && (
                  <div className="flex items-center justify-between gap-2 p-3.5 rounded-2xl glass-inset">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white/85 dark:bg-white/[0.08] text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73] dark:text-[#98989d]">
                          Email
                        </div>
                        <a
                          href={`mailto:${personal.email}`}
                          className="block text-xs sm:text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] font-mono truncate hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors"
                        >
                          {personal.email}
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      id="contact-copy-email-btn"
                      className="w-9 h-9 rounded-full bg-white/80 dark:bg-white/[0.09] hover:bg-white dark:hover:bg-white/[0.16] text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white flex items-center justify-center shrink-0 transition-colors active:scale-95"
                      title="Copy Email Address"
                      aria-label="Copy Email Address"
                    >
                      {copiedEmail ? (
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {/* Location */}
                {personal.location && (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl glass-inset">
                    <div className="w-9 h-9 rounded-xl bg-white/85 dark:bg-white/[0.08] text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6e6e73] dark:text-[#98989d]">
                        Location
                      </div>
                      <div className="text-xs sm:text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {personal.location}
                      </div>
                    </div>
                  </div>
                )}

                {/* Meeting Link */}
                {personal.meetingUrl && (
                  <div className="p-4 rounded-2xl bg-[#0071e3]/[0.09] dark:bg-[#2997ff]/[0.11] border border-[#0071e3]/20 dark:border-[#2997ff]/25 space-y-2.5">
                    <div className="flex items-center gap-2 text-[#1d1d1f] dark:text-[#f5f5f7] font-semibold text-xs">
                      <Calendar className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
                      <span>Schedule a Call</span>
                    </div>
                    <p className="text-xs text-[#52525b] dark:text-[#a1a1a6] leading-relaxed">
                      Prefer a quick conversation? Book a convenient time directly on my calendar.
                    </p>
                    <a
                      href={personal.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
                    >
                      <span>Open Calendar</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal variant="scale-in" delay={0.1} className="lg:col-span-7">
            <div className="glass-card rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-8 lg:p-9">
              <h3 className="text-[1.02rem] sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-snug mb-1">
                Send a Message
              </h3>
              <p className="text-xs text-[#52525b] dark:text-[#a1a1a6] tracking-[-0.005em] leading-relaxed mb-5 sm:mb-6">
                Messages are delivered straight to my personal inbox.
              </p>

              {isSuccess && (
                <div className="mb-5 p-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <div>
                    <div className="font-semibold">Message sent successfully</div>
                    <div className="text-xs opacity-85">
                      Thank you for reaching out. I will get back to you shortly.
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                      htmlFor="contact-name"
                    >
                      Your Name <span className="text-[#0071e3] dark:text-[#2997ff]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Alex Morgan"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 sm:py-2.5 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:bg-white/85 dark:focus:bg-[#1c1c20] focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 dark:focus:ring-[#2997ff]/20 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                      htmlFor="contact-email"
                    >
                      Your Email <span className="text-[#0071e3] dark:text-[#2997ff]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="alex@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 sm:py-2.5 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:bg-white/85 dark:focus:bg-[#1c1c20] focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 dark:focus:ring-[#2997ff]/20 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                      htmlFor="contact-category"
                    >
                      Inquiry Type
                    </label>
                    <select
                      id="contact-category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-3 sm:py-2.5 rounded-xl glass-inset dark:bg-[#1c1c20] text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm focus:outline-none focus:bg-white/85 dark:focus:bg-[#1c1c20] focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 dark:focus:ring-[#2997ff]/20 transition-all"
                    >
                      <option value="Project Inquiry">Project Inquiry</option>
                      <option value="Job Opportunity">Full-time / Job Opportunity</option>
                      <option value="Freelance Consulting">Freelance Consulting</option>
                      <option value="Mentorship & Coffee">Mentorship &amp; Coffee</option>
                      <option value="General">General Question</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                      htmlFor="contact-subject"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder="Architecture collaboration"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 sm:py-2.5 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:bg-white/85 dark:focus:bg-[#1c1c20] focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 dark:focus:ring-[#2997ff]/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                    htmlFor="contact-message"
                  >
                    Message <span className="text-[#0071e3] dark:text-[#2997ff]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder="Tell me about your project, timeline, or goals..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:bg-white/85 dark:focus:bg-[#1c1c20] focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 dark:focus:ring-[#2997ff]/20 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  id="contact-submit-button"
                  className="w-full min-h-[48px] py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-50 text-white font-medium text-sm shadow-[0_6px_18px_rgba(0,113,227,0.3)] flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
