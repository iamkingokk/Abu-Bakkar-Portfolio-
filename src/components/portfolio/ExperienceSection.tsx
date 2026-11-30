import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ExternalLink, Trophy, Award, TrendingUp } from 'lucide-react';
import { Reveal } from '../common/Reveal';

const HONORS_AND_AWARDS = [
  {
    id: 'honor-eotm-july-2026',
    title: 'Employee of the Month — July 2026',
    subtitle: 'Finance Manager · SpeedNet. Khulna',
    badge: 'July 2026',
    icon: Trophy,
    description:
      'Recognized for outstanding financial management, customer billing oversight, accurate monthly reporting, and dependable leadership across operations.',
  },
  {
    id: 'honor-desk-organizer-2x',
    title: '2× Best Desk Organizer Award',
    subtitle: 'SpeedNet. Khulna · Twice Selected',
    badge: '2× Winner',
    icon: Award,
    description:
      'Selected twice for maintaining an exceptionally neat, clutter-free, and structured workspace that reflects strong daily operational discipline.',
  },
];

export const ExperienceSection: React.FC = () => {
  const { data } = usePortfolio();
  const { experience } = data;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'Present';
    try {
      const [year, month] = dateStr.split('-');
      if (!year) return dateStr;
      const date = new Date(parseInt(year), month ? parseInt(month) - 1 : 0);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <section
      id="experience"
      className="snap-start scroll-mt-14 py-16 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-transparent transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal variant="fade-up" className="max-w-2xl mb-8 sm:mb-12 space-y-2 sm:space-y-3">
          <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
            Experience &amp; Recognition
          </p>
          <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
            Working experience and measurable impact.
          </h2>
          <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
            A chronological record of finance management, IT operations, networking, and recognized team contributions.
          </p>
        </Reveal>

        {/* Dedicated Honors & Awards Spotlight */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-7 sm:mb-9">
          {HONORS_AND_AWARDS.map((award, idx) => {
            const Icon = award.icon;
            return (
              <Reveal key={award.id} variant="scale-in" delay={idx * 0.07}>
                <div className="relative overflow-hidden h-full glass-card hover:bg-white/75 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-6 border border-amber-500/25 dark:border-amber-400/25 transition-all duration-300">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-14 -right-14 w-36 h-36 rounded-full bg-amber-500/12 dark:bg-amber-400/14 blur-2xl"
                  />
                  <div className="relative z-10 flex items-start gap-3.5 sm:gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-amber-500/15 dark:bg-amber-400/18 text-amber-600 dark:text-amber-300 border border-amber-500/25 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
                          Honors &amp; Award
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold font-mono bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">
                          {award.badge}
                        </span>
                      </div>
                      <h3 className="text-[1rem] sm:text-[1.08rem] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.024em] leading-snug">
                        {award.title}
                      </h3>
                      <p className="text-xs font-medium text-[#0071e3] dark:text-[#2997ff]">
                        {award.subtitle}
                      </p>
                      <p className="text-[12.5px] sm:text-[13px] text-[#3a3a40] dark:text-[#b4b4bb] tracking-[-0.006em] leading-[1.56] pt-0.5">
                        {award.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Chronological Glass Cards */}
        <div className="space-y-4 sm:space-y-6">
          {experience && experience.length > 0 ? (
            experience.map((item, idx) => (
              <Reveal key={item.id || idx} variant="fade-up" delay={Math.min(idx * 0.07, 0.2)}>
                <article className="glass-card hover:bg-white/70 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-8 transition-all duration-300">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                    {/* Role & Company Header + Career Progression */}
                    <div className="lg:col-span-4 flex flex-col gap-4 sm:gap-5">
                      <div className="space-y-1.5 sm:space-y-2">
                        <div className="text-[11px] sm:text-xs font-mono tabular-nums font-medium text-[#52525b] dark:text-[#98989d]">
                          {formatDate(item.startDate)} &mdash; {item.current ? 'Present' : formatDate(item.endDate)}
                        </div>
                        <h3 className="text-[1.06rem] sm:text-xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.028em] leading-[1.24]">
                          {item.role}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[13.5px] sm:text-sm font-medium tracking-[-0.01em] text-[#0071e3] dark:text-[#2997ff]">
                          <span>{item.company}</span>
                          {item.companyUrl && (
                            <a
                              href={item.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#6e6e73] dark:text-[#98989d] hover:text-[#1d1d1f] dark:hover:text-white transition-colors p-0.5"
                              title="Visit Company"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <div className="text-[11.5px] sm:text-xs text-[#52525b] dark:text-[#98989d] leading-snug">
                          {[item.employmentType, item.location, item.current ? 'Current' : null]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </div>

                      {item.progression && item.progression.length > 0 && (
                        <div className="flex-1 flex flex-col justify-between glass-inset rounded-2xl p-4 sm:p-4.5 border border-black/[0.06] dark:border-white/[0.08]">
                          <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0071e3] dark:text-[#2997ff]">
                              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                              <span>Career Progression</span>
                            </div>
                            <span className="text-[10px] font-mono tabular-nums text-[#6e6e73] dark:text-[#98989d]">
                              {item.progression.length} Roles
                            </span>
                          </div>

                          <ol className="relative flex-1 flex flex-col justify-between gap-3 pt-3.5 pl-5">
                            <span
                              aria-hidden="true"
                              className="absolute left-[5px] top-6 bottom-5 w-[1.5px] bg-gradient-to-b from-black/15 via-[#0071e3]/45 to-[#0071e3] dark:from-white/20 dark:via-[#2997ff]/50 dark:to-[#2997ff]"
                            />
                            {item.progression.map((step, sIdx) => {
                              const isCurrentStep =
                                Boolean(step.current) || sIdx === (item.progression?.length || 0) - 1;
                              return (
                                <li
                                  key={`${step.title}-${sIdx}`}
                                  className={`relative rounded-xl transition-colors ${
                                    isCurrentStep
                                      ? 'bg-[#0071e3]/[0.08] dark:bg-[#2997ff]/[0.12] px-3 py-2.5 border border-[#0071e3]/22 dark:border-[#2997ff]/28'
                                      : 'px-2.5 py-1.5 bg-white/45 dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`absolute rounded-full ${
                                      isCurrentStep
                                        ? '-left-[19.5px] top-[14px] w-2.5 h-2.5 bg-[#0071e3] dark:bg-[#2997ff] ring-4 ring-[#0071e3]/20 dark:ring-[#2997ff]/25'
                                        : '-left-[18.5px] top-[12px] w-2 h-2 bg-white dark:bg-[#1c1c1e] border-[1.5px] border-[#0071e3]/65 dark:border-[#2997ff]/75'
                                    }`}
                                  />
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`text-[9.5px] font-mono uppercase tracking-[0.12em] font-semibold ${
                                        isCurrentStep
                                          ? 'text-[#0071e3] dark:text-[#2997ff]'
                                          : 'text-[#6e6e73] dark:text-[#8e8e93]'
                                      }`}
                                    >
                                      {String(sIdx + 1).padStart(2, '0')}
                                      {step.stage ? ` · ${step.stage}` : ''}
                                    </span>
                                  </div>
                                  <div
                                    className={`text-[12.5px] sm:text-[13px] leading-snug mt-0.5 tracking-[-0.012em] ${
                                      isCurrentStep
                                        ? 'font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]'
                                        : 'font-semibold text-[#2c2c30] dark:text-[#d8d8de]'
                                    }`}
                                  >
                                    {step.title}
                                  </div>
                                  {step.summary && (
                                    <p className="text-[11px] leading-[1.45] text-[#52525b] dark:text-[#98989d] mt-1">
                                      {step.summary}
                                    </p>
                                  )}
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      )}
                    </div>

                    {/* Description, Highlights & Tech Stack */}
                    <div className="lg:col-span-8 space-y-3.5 sm:space-y-5 pt-4 border-t border-black/[0.07] dark:border-white/[0.09] lg:pt-0 lg:border-t-0 lg:border-l lg:pl-8">
                      {item.description && (
                        <p className="text-[13.5px] sm:text-[15px] text-[#3a3a40] dark:text-[#d2d2d7] tracking-[-0.008em] leading-[1.6] sm:leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {item.highlights && item.highlights.length > 0 && (
                        <ul className="space-y-2">
                          {item.highlights.map((highlight, hIdx) => (
                            <li
                              key={hIdx}
                              className="flex items-start gap-2.5 text-[12.75px] sm:text-[13.5px] text-[#3a3a40] dark:text-[#b4b4bb] tracking-[-0.006em] leading-[1.58] sm:leading-relaxed"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#0071e3] dark:bg-[#2997ff] mt-[7px] shrink-0" />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {item.technologies && item.technologies.length > 0 && (
                        <div className="pt-3.5 border-t border-black/[0.07] dark:border-white/[0.09] flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[11.5px] sm:text-xs">
                          <span className="text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6e6e73] dark:text-[#98989d] mr-1">
                            Stack
                          </span>
                          {item.technologies.map((tech, tIdx) => (
                            <span key={tIdx} className="font-mono text-[#3a3a40] dark:text-[#d2d2d7]">
                              {tech}
                              {tIdx < item.technologies.length - 1 && (
                                <span className="text-black/25 dark:text-white/25 ml-2.5">/</span>
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))
          ) : (
            <div className="text-[#6e6e73] dark:text-[#98989d] text-sm">
              No experience entries added yet.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
