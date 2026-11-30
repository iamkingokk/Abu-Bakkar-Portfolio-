import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ArrowRight, FileText, Mail, MapPin } from 'lucide-react';
import { IconRenderer } from '../common/IconRenderer';
import { SafeImage } from '../common/SafeImage';
import { CipherTypewriter } from '../common/CipherTypewriter';
import { Reveal } from '../common/Reveal';
import { ResumeModal } from './ResumeModal';

export const HeroSection: React.FC = () => {
  const { data } = usePortfolio();
  const { personal } = data;
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  return (
    <section
      id="hero"
      className="relative snap-start scroll-mt-14 pt-6 pb-12 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24 bg-transparent transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
          {/* Full-Presence Editorial Portrait Card with Subtle Ambient Aura */}
          <Reveal
            immediate
            variant="scale-in"
            delay={0.05}
            className="order-1 lg:order-2 lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[348px] sm:max-w-[380px] lg:max-w-[400px]">
              {/* Soft ambient atmospheric glow fills space gracefully around portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[2.6rem] bg-gradient-to-tr from-[#0071e3]/22 via-[#38bdf8]/12 to-indigo-500/20 dark:from-[#2997ff]/24 dark:via-[#0a84ff]/14 dark:to-indigo-500/18 blur-2xl opacity-85"
              />

              <div className="relative rounded-[2rem] sm:rounded-[2.25rem] p-2 sm:p-2.5 glass-card">
                <div className="overflow-hidden rounded-[1.55rem] sm:rounded-[1.75rem] aspect-[4/4.35] sm:aspect-[4/4.75] bg-[#dde5f0] dark:bg-[#16161a] relative">
                  <SafeImage
                    src={personal.avatarUrl}
                    alt={personal.name}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
                    fallbackInitials={personal.name?.charAt(0) || 'A'}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/82 via-black/38 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3.5 inset-x-3.5 sm:bottom-4 sm:inset-x-4 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-left">
                    <div className="text-[15px] sm:text-[16px] font-semibold text-white tracking-[-0.02em] leading-tight">
                      {personal.name}
                    </div>
                    <p className="text-[11px] sm:text-xs text-white/80 font-normal mt-0.5 line-clamp-1">
                      {personal.title}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Organized Editorial Intro, Typewriter Greeting, Meta Card & Action Cluster */}
          <Reveal
            immediate
            variant="fade-up"
            delay={0.1}
            className="order-2 lg:order-1 lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left"
          >
            {/* Eyebrow */}
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.2em] leading-snug text-[#0071e3] dark:text-[#2997ff]">
              IT Operations &middot; Administration &middot; Technology
            </p>

            {/* Apple-Esque Typewriter Headline & Role */}
            <div className="space-y-2">
              <h1 className="text-[1.72rem] sm:text-5xl xl:text-[3.5rem] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.04em] sm:tracking-[-0.035em] leading-[1.08] text-balance">
                <CipherTypewriter
                  prefix="Hi, I'm "
                  text={personal.name || 'Abu Bakkar Siddik'}
                  highlightClassName="bg-gradient-to-r from-[#1d1d1f] via-[#0071e3] to-[#0071e3] dark:from-[#ffffff] dark:via-[#2997ff] dark:to-[#66b2ff] bg-clip-text text-transparent"
                />
              </h1>
              <p className="text-[14.5px] sm:text-xl font-medium text-[#52525b] dark:text-[#a1a1a6] tracking-[-0.02em] sm:tracking-[-0.015em] leading-[1.35]">
                {personal.title}
              </p>
            </div>

            {/* Concise Value Summary */}
            <p className="text-[13.75px] sm:text-[16px] text-[#3a3a40] dark:text-[#b4b4bb] tracking-[-0.008em] leading-[1.6] sm:leading-[1.65] max-w-xl mx-auto lg:mx-0">
              {personal.tagline || personal.bio}
            </p>

            {/* Neatly Organized Location & Email Glass Strip (Email Only — Never Phone) */}
            {(personal.location || personal.email) && (
              <div className="inline-flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 rounded-2xl glass-card px-4 py-2.5 text-left mx-auto lg:mx-0 max-w-full">
                {personal.location && (
                  <div className="flex items-center gap-2 text-xs text-[#3a3a40] dark:text-[#d2d2d7] sm:pr-4">
                    <MapPin className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                    <span className="truncate">{personal.location}</span>
                  </div>
                )}
                {personal.location && personal.email && (
                  <span
                    aria-hidden="true"
                    className="hidden sm:block w-px h-4 bg-black/10 dark:bg-white/15 shrink-0"
                  />
                )}
                {personal.email && (
                  <a
                    href={`mailto:${personal.email}`}
                    className="flex items-center gap-2 text-xs font-mono text-[#3a3a40] dark:text-[#d2d2d7] hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors sm:pl-4 min-w-0"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                    <span className="truncate">{personal.email}</span>
                  </a>
                )}
              </div>
            )}

            {/* Clean Unified CTA Row: Primary Contact + ATS Resume (PDF / PNG) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-row items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1 max-w-md mx-auto lg:mx-0 sm:max-w-none">
              <a
                href="#contact"
                id="hero-contact-cta-btn"
                className="min-h-[46px] px-4 sm:px-6 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.32)] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
              >
                <span>Get in Touch</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </a>

              <button
                type="button"
                onClick={() => setIsResumeOpen(true)}
                id="hero-resume-cta-btn"
                className="min-h-[46px] px-4 sm:px-6 py-3 rounded-full glass-card hover:bg-white/75 dark:hover:bg-white/[0.12] text-[#1d1d1f] dark:text-[#f5f5f7] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                <span>View Resume</span>
              </button>
            </div>

            {/* Compact Single-Row Social Bar */}
            {personal.socials && personal.socials.length > 0 && (
              <div className="pt-1 flex items-center justify-center lg:justify-start gap-2">
                {personal.socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-card hover:bg-white/75 dark:hover:bg-white/[0.12] text-[#3a3a40] dark:text-[#d2d2d7] hover:text-[#0071e3] dark:hover:text-[#2997ff] text-xs font-medium transition-all active:scale-95"
                    aria-label={social.platform}
                    title={social.platform}
                  >
                    <IconRenderer name={social.iconName} className="w-3.5 h-3.5" />
                    <span>{social.platform}</span>
                  </a>
                ))}
              </div>
            )}
          </Reveal>
        </div>

        {/* Crisp 2x2 Mobile / 4x1 Desktop Frosted Glass Stats Strip */}
        {personal.quickStats && personal.quickStats.length > 0 && (
          <Reveal
            variant="scale-in"
            delay={0.14}
            className="mt-10 sm:mt-14 lg:mt-16 rounded-[1.5rem] sm:rounded-[1.75rem] overflow-hidden glass-card"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 divide-x divide-black/[0.07] dark:divide-white/[0.09]">
              {personal.quickStats.map((stat, idx) => (
                <div
                  key={stat.id || idx}
                  className="px-4 py-4 sm:px-6 sm:py-6 text-center transition-colors hover:bg-white/40 dark:hover:bg-white/[0.04]"
                >
                  <div className="text-[1.6rem] sm:text-3xl lg:text-4xl font-semibold tabular-nums tracking-[-0.038em] leading-none text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {stat.value}
                    <span className="text-[#0071e3] dark:text-[#2997ff]">{stat.suffix}</span>
                  </div>
                  <div className="text-[11px] sm:text-xs font-semibold text-[#3a3a40] dark:text-[#d2d2d7] mt-1.5 tracking-[-0.005em] leading-tight">
                    {stat.label}
                  </div>
                  {stat.description && (
                    <div className="text-[10.5px] sm:text-[11px] text-[#6e6e73] dark:text-[#8e8e93] mt-0.5 leading-snug line-clamp-1">
                      {stat.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      {/* Interactive ATS-Friendly Resume Viewer & Downloader (PDF & PNG) */}
      <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />
    </section>
  );
};
