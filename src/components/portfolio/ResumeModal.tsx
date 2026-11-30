import React, { useEffect } from 'react';
import { X, Download, Mail, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { downloadAtsResumePdf } from '../../utils/atsResumeGenerator';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const formatDisplayDate = (dateStr: string): string => {
  if (!dateStr) return '';
  if (/^[A-Za-z]/.test(dateStr)) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length === 1) return parts[0];
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  if (Number.isNaN(year) || Number.isNaN(month)) return dateStr;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const { data, showNotification } = usePortfolio();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    downloadAtsResumePdf(data);
    showNotification('PDF resume downloaded');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-black/72 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[92dvh] sm:h-[90vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] overflow-hidden glass-card bg-white/90 dark:bg-[#121216]/94 border border-white/75 dark:border-white/[0.14] shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header (Clean — No PNG View, No ATS Badge) */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.08] dark:border-white/[0.1] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em] truncate">
              Resume &middot; PDF Preview
            </h3>
            <p className="text-[11px] text-[#52525b] dark:text-[#98989d] mt-0.5 hidden sm:block">
              Clean, structured document layout ready for download.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume preview"
            className="w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.09] hover:bg-black/[0.12] dark:hover:bg-white/[0.16] text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable PDF Document Preview */}
        <div className="flex-1 overflow-y-auto bg-[#dce3ee]/60 dark:bg-[#09090d]/85 p-3 sm:p-6 md:p-8">
          <div className="mx-auto max-w-[780px] bg-white text-[#1f2937] rounded-xl shadow-[0_14px_45px_rgba(0,0,0,0.22)] overflow-hidden border border-black/10">
            {/* Crisp Navy Top Accent Bar */}
            <div className="h-1.5 w-full bg-[#0f3d73]" />

            <div className="p-5 sm:p-10 space-y-6 text-left">
              {/* Header */}
              <header className="space-y-2.5 pb-4 border-b border-slate-200">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f3d73] uppercase">
                  {data.personal.name}
                </h1>
                {data.personal.title && (
                  <p className="text-xs sm:text-sm font-semibold text-slate-600">
                    {data.personal.title}
                  </p>
                )}

                <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap gap-y-1.5 gap-x-5 text-xs sm:text-[13px] text-slate-700">
                  {data.personal.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0f3d73] shrink-0" />
                      <span>{data.personal.location}</span>
                    </span>
                  )}
                  {data.personal.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#0f3d73] shrink-0" />
                      <span className="font-mono text-[12px]">{data.personal.email}</span>
                    </span>
                  )}
                </div>
              </header>

              {/* Summary */}
              {(data.personal.bio || data.personal.tagline) && (
                <section className="space-y-2">
                  <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] text-[#0f3d73] border-b-[1.5px] border-[#0f3d73] pb-1">
                    Summary
                  </h2>
                  <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-700">
                    {data.personal.bio || data.personal.tagline}
                  </p>
                </section>
              )}

              {/* Work Experience */}
              {data.experience && data.experience.length > 0 && (
                <section className="space-y-4">
                  <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] text-[#0f3d73] border-b-[1.5px] border-[#0f3d73] pb-1">
                    Work Experience
                  </h2>

                  <div className="space-y-4">
                    {data.experience.map((exp) => {
                      const bullets =
                        exp.highlights && exp.highlights.length > 0
                          ? exp.highlights
                          : exp.description
                            ? [exp.description]
                            : [];
                      return (
                        <div key={exp.id} className="space-y-1.5">
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                            <div className="text-[13.5px] sm:text-sm font-bold text-slate-900">
                              {exp.company}
                            </div>
                            <div className="text-[11.5px] sm:text-xs font-semibold text-slate-600 shrink-0">
                              {formatDisplayDate(exp.startDate)} &ndash;{' '}
                              {exp.current ? 'Present' : formatDisplayDate(exp.endDate)}
                            </div>
                          </div>

                          <div className="text-xs sm:text-[13px] font-semibold text-[#0f3d73]">
                            {exp.role}
                          </div>

                          {exp.progression && exp.progression.length > 0 && (
                            <div className="text-[11px] sm:text-xs text-slate-600">
                              <span className="font-semibold text-slate-800">Career Progression:</span>{' '}
                              {exp.progression.map((p) => p.title).join(' → ')}
                            </div>
                          )}

                          {bullets.length > 0 && (
                            <ul className="list-disc pl-4 sm:pl-5 space-y-1 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                              {bullets.map((b, i) => (
                                <li key={i}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Education */}
              {data.education && data.education.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] text-[#0f3d73] border-b-[1.5px] border-[#0f3d73] pb-1">
                    Education
                  </h2>
                  <div className="space-y-3">
                    {data.education.map((edu) => (
                      <div key={edu.id} className="space-y-0.5">
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                          <div className="text-[13.5px] sm:text-sm font-bold text-slate-900">
                            {edu.degree}
                          </div>
                          <div className="text-[11.5px] sm:text-xs font-semibold text-slate-600 shrink-0">
                            {formatDisplayDate(edu.startDate)} &ndash;{' '}
                            {edu.current ? 'Present' : formatDisplayDate(edu.endDate)}
                          </div>
                        </div>
                        <div className="text-xs sm:text-[13px] text-slate-700">
                          {edu.institution}
                        </div>
                        {edu.field && (
                          <ul className="list-disc pl-4 sm:pl-5 text-xs sm:text-[13px] text-slate-700">
                            <li>Major in {edu.field}</li>
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Skills, Tools & Languages */}
              {((data.skills && data.skills.length > 0) ||
                (data.personal.languages && data.personal.languages.length > 0)) && (
                <section className="space-y-2.5">
                  <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] text-[#0f3d73] border-b-[1.5px] border-[#0f3d73] pb-1">
                    Skills, Tools &amp; Languages
                  </h2>
                  <ul className="list-disc pl-4 sm:pl-5 space-y-1.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                    {data.skills?.map((cat) => (
                      <li key={cat.id}>
                        <span className="font-bold text-slate-900">{cat.category}:</span>{' '}
                        {cat.skills.map((s) => s.name).join(', ')}
                      </li>
                    ))}
                    {data.personal.languages && data.personal.languages.length > 0 && (
                      <li>
                        <span className="font-bold text-slate-900">Languages:</span>{' '}
                        {data.personal.languages
                          .map((l) => `${l.language} (${l.proficiency})`)
                          .join(', ')}
                      </li>
                    )}
                  </ul>
                </section>
              )}

              {/* Honors, Awards & Certifications */}
              {data.certifications && data.certifications.length > 0 && (
                <section className="space-y-2.5">
                  <h2 className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] text-[#0f3d73] border-b-[1.5px] border-[#0f3d73] pb-1">
                    Honors, Awards &amp; Certifications
                  </h2>
                  <ul className="list-disc pl-4 sm:pl-5 space-y-1.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                    {data.certifications.map((cert) => (
                      <li key={cert.id}>
                        <span className="font-bold text-slate-900">{cert.name}</span> &mdash;{' '}
                        {cert.issuer}
                        {cert.issueDate ? ` (${formatDisplayDate(cert.issueDate)})` : ''}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Sticky Download Bar */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 border-t border-black/[0.08] dark:border-white/[0.1] bg-white/75 dark:bg-[#121216]/90 backdrop-blur-xl flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#52525b] dark:text-[#98989d] hidden sm:inline">
            Selectable-text PDF format ready for recruiters &amp; hiring systems.
          </span>

          <button
            type="button"
            onClick={handleDownloadPdf}
            id="resume-download-pdf-btn"
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.3)] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
