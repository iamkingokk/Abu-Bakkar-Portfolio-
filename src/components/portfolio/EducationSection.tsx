import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { GraduationCap, Award, ExternalLink } from 'lucide-react';
import { Reveal } from '../common/Reveal';

export const EducationSection: React.FC = () => {
  const { data } = usePortfolio();
  const { education, certifications } = data;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const [year, month] = dateStr.split('-');
      if (!year) return dateStr;
      return month ? `${month}/${year}` : year;
    } catch {
      return dateStr;
    }
  };

  return (
    <section
      id="education"
      className="snap-start scroll-mt-14 py-16 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#d8e2f1]/20 dark:bg-white/[0.015] transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal variant="fade-up" className="max-w-2xl mb-9 sm:mb-14 space-y-2 sm:space-y-3">
          <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
            Education &amp; Credentials
          </p>
          <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
            Academic foundations and verified certifications.
          </h2>
          <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
            Grounded in computer science fundamentals and validated industry expertise.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 items-start">
          {/* Formal Education Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#52525b] dark:text-[#98989d]">
              <GraduationCap className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
              <span>Formal Education</span>
            </div>

            <div className="space-y-3.5 sm:space-y-4">
              {education && education.length > 0 ? (
                education.map((edu, idx) => (
                  <Reveal key={edu.id || idx} variant="scale-in" delay={Math.min(idx * 0.07, 0.2)}>
                    <div className="glass-card hover:bg-white/70 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-7 transition-all space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5">
                        <div>
                          <h3 className="text-[1.02rem] sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-[1.25]">
                            {edu.degree}
                          </h3>
                          <p className="text-[12.5px] sm:text-sm font-medium tracking-[-0.01em] leading-snug text-[#0071e3] dark:text-[#2997ff] mt-1">
                            {edu.field}
                            <span className="text-[#52525b] dark:text-[#a1a1a6] font-normal">
                              {' '}
                              &middot; {edu.institution}
                            </span>
                          </p>
                        </div>

                        <span className="text-[11px] sm:text-xs font-mono tabular-nums text-[#52525b] dark:text-[#98989d] shrink-0">
                          {formatDate(edu.startDate)} &mdash; {edu.current ? 'Present' : formatDate(edu.endDate)}
                        </span>
                      </div>

                      {(edu.grade || edu.location) && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52525b] dark:text-[#98989d]">
                          {edu.grade && (
                            <span className="font-mono font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {edu.grade}
                            </span>
                          )}
                          {edu.grade && edu.location && (
                            <span className="text-black/25 dark:text-white/25">&middot;</span>
                          )}
                          {edu.location && <span>{edu.location}</span>}
                        </div>
                      )}

                      {edu.highlights && edu.highlights.length > 0 && (
                        <ul className="space-y-2 pt-3 border-t border-black/[0.07] dark:border-white/[0.09]">
                          {edu.highlights.map((h, hIdx) => (
                            <li
                              key={hIdx}
                              className="flex items-start gap-2.5 text-[12.5px] sm:text-[13px] text-[#3a3a40] dark:text-[#b4b4bb] tracking-[-0.006em] leading-[1.56]"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#0071e3] dark:bg-[#2997ff] mt-[7px] shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Reveal>
                ))
              ) : (
                <div className="text-[#6e6e73] dark:text-[#98989d] text-sm">No education entries added.</div>
              )}
            </div>
          </div>

          {/* Honors, Awards & Certifications Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#52525b] dark:text-[#98989d]">
              <Award className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
              <span>Honors, Awards &amp; Certifications</span>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {certifications && certifications.length > 0 ? (
                certifications.map((cert, idx) => {
                  const isAward =
                    cert.id?.startsWith('award-') ||
                    /employee of the month|best desk organizer|award/i.test(cert.name || '');
                  return (
                    <Reveal key={cert.id || idx} variant="fade-up" delay={Math.min(0.06 + idx * 0.06, 0.24)}>
                      <div
                        className={`glass-card hover:bg-white/70 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.5rem] p-4 sm:p-5 transition-all space-y-2 ${
                          isAward ? 'border border-amber-500/25 dark:border-amber-400/25' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {isAward && (
                              <span className="inline-block mb-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.12em] bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                                Honor &amp; Award
                              </span>
                            )}
                            <h4 className="text-[14px] sm:text-[15px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.022em] leading-[1.3]">
                              {cert.name}
                            </h4>
                            <p className="text-xs font-medium tracking-[-0.008em] text-[#0071e3] dark:text-[#2997ff] mt-1">
                              {cert.issuer}
                            </p>
                          </div>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-8 h-8 rounded-full glass-inset hover:border-[#0071e3]/40 dark:hover:border-[#2997ff]/40 text-[#52525b] dark:text-[#a1a1a6] hover:text-[#0071e3] dark:hover:text-[#2997ff] flex items-center justify-center shrink-0 transition-colors"
                              title="Verify Credential"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#6e6e73] dark:text-[#98989d]">
                          {cert.issueDate && <span>{isAward ? 'Awarded' : 'Issued'} {formatDate(cert.issueDate)}</span>}
                          {cert.issueDate && cert.credentialId && <span>&middot;</span>}
                          {cert.credentialId && <span className="break-all">{cert.credentialId}</span>}
                        </div>
                      </div>
                    </Reveal>
                  );
                })
              ) : (
                <div className="text-[#6e6e73] dark:text-[#98989d] text-sm">No certifications added yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
