import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Globe, Award, Lightbulb, Compass, Rocket } from 'lucide-react';
import { Reveal } from '../common/Reveal';

export const AboutSection: React.FC = () => {
  const { data } = usePortfolio();
  const { personal } = data;

  const corePillars = [
    {
      icon: Lightbulb,
      title: 'Architectural Thinking',
      description: 'Designing systems with clean boundaries, high resilience, and room for scalable long-term growth.',
    },
    {
      icon: Rocket,
      title: 'Performance & Speed',
      description: 'Obsessed with sub-second page loads, query optimizations, and zero-bloat modular bundles.',
    },
    {
      icon: Award,
      title: 'Continuous Craftsmanship',
      description: 'Constantly adopting modern toolchains, strict type safety, and automated test coverage.',
    },
    {
      icon: Compass,
      title: 'Collaborative Mindset',
      description: 'Bridging engineering rigor with clear communication, mentorship, and empathetic teamwork.',
    },
  ];

  return (
    <section
      id="about"
      className="snap-start scroll-mt-14 py-16 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#d8e2f1]/20 dark:bg-white/[0.015] transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal variant="fade-up" className="max-w-2xl mb-9 sm:mb-14 space-y-2 sm:space-y-3">
          <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
            About
          </p>
          <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
            Thoughtful engineering built for clarity, resilience, and longevity.
          </h2>
          <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
            The mindset, journey, and technical philosophy behind my craft.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Detailed Story */}
          <Reveal variant="scale-in" delay={0.05} className="lg:col-span-7">
            <div className="glass-card rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-8 lg:p-9 space-y-4 sm:space-y-6">
              <h3 className="text-[1.02rem] sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-snug">
                The Story So Far
              </h3>
              <div className="text-[13.75px] sm:text-[15px] text-[#3a3a40] dark:text-[#d2d2d7] tracking-[-0.008em] leading-[1.66] sm:leading-[1.75] whitespace-pre-line">
                {personal.detailedAbout || personal.bio}
              </div>

              {personal.languages && personal.languages.length > 0 && (
                <div className="pt-5 border-t border-black/[0.07] dark:border-white/[0.09] space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6e6e73] dark:text-[#98989d]">
                    <Globe className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff]" />
                    <span>Languages</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    {personal.languages.map((lang) => (
                      <div key={lang.id} className="inline-flex items-baseline gap-1.5">
                        <span className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                          {lang.language}
                        </span>
                        <span className="text-xs text-[#52525b] dark:text-[#98989d]">
                          &middot; {lang.proficiency}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          {/* Core Principles */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 sm:gap-4">
            {corePillars.map((pillar, idx) => {
              const PillarIcon = pillar.icon;
              return (
                <Reveal key={idx} variant="fade-up" delay={0.06 + idx * 0.06}>
                  <div className="glass-card hover:bg-white/70 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.5rem] p-4 sm:p-5 flex gap-3.5 sm:gap-4 transition-all duration-300 group h-full">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl glass-inset text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                      <PillarIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[14px] sm:text-[15px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em] leading-snug">
                        {pillar.title}
                      </h4>
                      <p className="text-[12.5px] sm:text-[13px] text-[#52525b] dark:text-[#a1a1a6] mt-1 tracking-[-0.006em] leading-[1.55]">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
