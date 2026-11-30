import React, { useEffect, useState } from 'react';
import { X, Send, CheckCircle2, Sparkles } from 'lucide-react';
import { ActivityItem } from '../../types';
import { usePortfolio } from '../../context/PortfolioContext';
import { SafeImage } from '../common/SafeImage';

interface RequestDemoModalProps {
  project: ActivityItem | null;
  onClose: () => void;
}

export const RequestDemoModal: React.FC<RequestDemoModalProps> = ({ project, onClose }) => {
  const { submitContactMessage } = usePortfolio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!project) return;
    setSubmitted(false);
    setNotes('');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const trimmedNotes = notes.trim();
    const composedMessage = trimmedNotes
      ? `Live Demo Request for "${project.title}".\n\nRequester Notes:\n${trimmedNotes}`
      : `I would like to request a live demo walkthrough for "${project.title}".`;

    const ok = await submitContactMessage({
      name: name.trim(),
      email: email.trim(),
      subject: `Live Demo Request: ${project.title}`.slice(0, 160),
      message: composedMessage,
      category: 'Live Demo Request',
    });

    setIsSubmitting(false);
    if (ok) {
      setSubmitted(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Request Live Demo for ${project.title}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-[26px] sm:rounded-[26px] overflow-hidden glass-card bg-white/95 dark:bg-[#13141a]/96 border border-white/75 dark:border-white/[0.14] shadow-[0_24px_80px_rgba(0,0,0,0.58)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-black/[0.08] dark:border-white/[0.1] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0071e3] dark:text-[#2997ff]">
              Live Demo Access
            </p>
            <h3 className="text-base sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] mt-0.5">
              Request Live Demo
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live demo request form"
            className="w-9 h-9 rounded-full bg-black/[0.06] dark:bg-white/[0.09] hover:bg-black/[0.12] dark:hover:bg-white/[0.16] text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Project Context Strip */}
        <div className="px-5 sm:px-6 py-3.5 bg-[#e6edf7]/55 dark:bg-white/[0.035] border-b border-black/[0.06] dark:border-white/[0.08] flex items-center gap-3.5">
          {project.image && (
            <div className="w-16 h-11 rounded-lg overflow-hidden shrink-0 border border-black/[0.08] dark:border-white/[0.12] bg-[#0e1118]">
              <SafeImage
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#52525b] dark:text-[#98989d]">
              {project.categoryLabel || project.category}
            </div>
            <div className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] truncate">
              {project.title}
            </div>
          </div>
        </div>

        {submitted ? (
          <div className="p-6 sm:p-7 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Demo Request Received
              </h4>
              <p className="text-xs sm:text-[13px] text-[#52525b] dark:text-[#a1a1a6] leading-relaxed max-w-sm mx-auto">
                Thank you, {name || 'there'}. Your live demo request for{' '}
                <span className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">{project.title}</span>{' '}
                has been sent. I will follow up at{' '}
                <span className="font-medium text-[#0071e3] dark:text-[#2997ff]">{email}</span> shortly.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-6 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.3)] transition-all active:scale-[0.98]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
            <p className="text-xs sm:text-[13px] text-[#52525b] dark:text-[#a1a1a6] leading-relaxed">
              Enter your details below to receive private live demo access or schedule a quick walkthrough.
            </p>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="demo-req-name"
                  className="block text-xs font-medium text-[#1d1d1f] dark:text-[#e5e5ea] mb-1.5"
                >
                  Your Name *
                </label>
                <input
                  id="demo-req-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white/80 dark:bg-white/[0.06] border border-black/[0.12] dark:border-white/[0.14] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
                />
              </div>

              <div>
                <label
                  htmlFor="demo-req-email"
                  className="block text-xs font-medium text-[#1d1d1f] dark:text-[#e5e5ea] mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="demo-req-email"
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white/80 dark:bg-white/[0.06] border border-black/[0.12] dark:border-white/[0.14] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
                />
              </div>

              <div>
                <label
                  htmlFor="demo-req-notes"
                  className="block text-xs font-medium text-[#1d1d1f] dark:text-[#e5e5ea] mb-1.5"
                >
                  Message / Preferred Walkthrough Time (Optional)
                </label>
                <textarea
                  id="demo-req-notes"
                  rows={3}
                  maxLength={1500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Let me know your company, preferred time, or specific features you'd like to explore..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-white/[0.06] border border-black/[0.12] dark:border-white/[0.14] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3] resize-none"
                />
              </div>
            </div>

            <div className="pt-1 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 py-2 rounded-full glass-inset border border-black/[0.1] dark:border-white/[0.14] text-xs sm:text-sm font-medium text-[#3a3a40] dark:text-[#d2d2d7] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-60 text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.3)] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Demo Request</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
