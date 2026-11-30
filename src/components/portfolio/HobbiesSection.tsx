import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { IconRenderer } from '../common/IconRenderer';
import { Reveal } from '../common/Reveal';

export const HobbiesSection: React.FC = () => {
  const { data } = usePortfolio();
  const { hobbies } = data;

  return (
    <section
      id="hobbies"
      className="snap-start scroll-mt-14 py-16 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-transparent transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal variant="fade-up" className="max-w-2xl mb-9 sm:mb-14 space-y-2 sm:space-y-3">
          <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
            Beyond Work
          </p>
          <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
            Hobbies, interests, and curiosity.
          </h2>
          <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
            What keeps me inspired, balanced, and energized away from the keyboard.
          </p>
        </Reveal>

        {/* Hobbies Frosted Glass Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {hobbies && hobbies.length > 0 ? (
            hobbies.map((hobby, idx) => (
              <Reveal key={hobby.id || idx} variant="scale-in" delay={Math.min(idx * 0.06, 0.24)}>
                <div className="glass-card hover:bg-white/70 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-7 transition-all duration-300 flex flex-col justify-between space-y-4 sm:space-y-5 group h-full">
                  <div className="space-y-3.5 sm:space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl glass-inset text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                        <IconRenderer name={hobby.iconName} className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#6e6e73] dark:text-[#98989d]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[1.02rem] sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-snug">
                        {hobby.name}
                      </h3>
                      <p className="text-[13.25px] sm:text-[14px] text-[#3a3a40] dark:text-[#b4b4bb] tracking-[-0.006em] mt-1.5 leading-[1.58]">
                        {hobby.description}
                      </p>
                    </div>

                    {hobby.details && (
                      <p className="text-[12px] text-[#52525b] dark:text-[#98989d] tracking-[-0.005em] leading-[1.55] pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
                        {hobby.details}
                      </p>
                    )}
                  </div>

                  {hobby.tags && hobby.tags.length > 0 && (
                    <div className="pt-3 border-t border-black/[0.07] dark:border-white/[0.09] flex flex-wrap gap-x-2.5 gap-y-1 text-[11.5px] sm:text-xs font-mono text-[#52525b] dark:text-[#98989d]">
                      {hobby.tags.map((tag, tIdx) => (
                        <span key={tIdx}>#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </Reveal>
            ))
          ) : (
            <div className="col-span-3 text-center py-12 text-[#6e6e73] dark:text-[#98989d] text-sm">
              No hobbies added yet.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
