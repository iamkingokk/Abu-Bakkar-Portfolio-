import React, { useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ArrowUp, Sun, Moon, Mail, MapPin } from 'lucide-react';
import { IconRenderer } from './IconRenderer';
import { SafeImage } from './SafeImage';
import { Reveal } from './Reveal';

const FOOTER_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Education', href: '#education' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#activities' },
  { label: 'Hobbies', href: '#hobbies' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export const Footer: React.FC = () => {
  const { data, isDarkMode, toggleTheme, openAdminPortal } = usePortfolio();
  const tapCountRef = useRef(0);
  const lastTapTimeRef = useRef(0);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Hidden owner trigger: 3 quick taps/clicks on copyright text within 1.5s
  const handleSecretCopyrightTap = () => {
    const now = Date.now();
    if (now - lastTapTimeRef.current > 1500) {
      tapCountRef.current = 1;
    } else {
      tapCountRef.current += 1;
    }
    lastTapTimeRef.current = now;

    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      openAdminPortal();
    }
  };

  return (
    <footer
      id="main-app-footer"
      className="relative z-10 snap-end pt-6 pb-28 lg:pb-12 px-4 sm:px-6 lg:px-8"
    >
      <Reveal variant="fade-up" duration={0.6} className="max-w-6xl mx-auto">
        <div className="glass-card rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 lg:p-10 text-[#52525b] dark:text-[#a1a1a6]">
          {/* Top Structured Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-7 border-b border-black/[0.08] dark:border-white/[0.1]">
            {/* Brand & Socials */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={data.personal.avatarUrl}
                  alt={data.personal.name}
                  className="w-11 h-11 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.15] shrink-0"
                  fallbackInitials={data.personal.name?.charAt(0) || 'U'}
                />
                <div className="min-w-0">
                  <h4 className="text-[16px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em] truncate">
                    {data.personal.name}
                  </h4>
                  <p className="text-xs text-[#52525b] dark:text-[#98989d] truncate">
                    {data.personal.title}
                  </p>
                </div>
              </div>

              <p className="text-[13px] leading-relaxed text-[#52525b] dark:text-[#a1a1a6] max-w-sm">
                {data.personal.tagline ||
                  'Crafting thoughtful digital products, resilient engineering systems, and clean mobile-first experiences.'}
              </p>

              {data.personal.socials && data.personal.socials.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {data.personal.socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 rounded-full glass-inset text-[#1d1d1f]/80 dark:text-[#f5f5f7]/80 hover:text-[#0071e3] dark:hover:text-[#2997ff] hover:border-[#0071e3]/35 dark:hover:border-[#2997ff]/40 flex items-center justify-center transition-all active:scale-95"
                      aria-label={social.platform}
                      title={social.platform}
                    >
                      <IconRenderer name={social.iconName} className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Compact 2-Column Mobile Section Links */}
            <div className="md:col-span-3">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1d1d1f] dark:text-[#f5f5f7] mb-3.5">
                Sections
              </h5>
              <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-4 gap-y-2.5 text-[13px]">
                {FOOTER_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="inline-flex items-center text-[#52525b] dark:text-[#a1a1a6] hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct Email & Display Controls (Never Phone) */}
            <div className="md:col-span-4 space-y-3.5">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                Direct Contact
              </h5>

              {data.personal.email && (
                <a
                  href={`mailto:${data.personal.email}`}
                  className="flex items-center gap-3 p-3 rounded-2xl glass-inset hover:border-[#0071e3]/40 dark:hover:border-[#2997ff]/40 transition-all group"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#0071e3]/12 dark:bg-[#2997ff]/18 text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6e6e73] dark:text-[#98989d]">
                      Email
                    </div>
                    <div className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] truncate transition-colors">
                      {data.personal.email}
                    </div>
                  </div>
                </a>
              )}

              {data.personal.location && (
                <div className="flex items-center gap-2 text-xs text-[#52525b] dark:text-[#98989d] px-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                  <span>{data.personal.location}</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full glass-inset text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] hover:border-[#0071e3]/35 dark:hover:border-[#2997ff]/35 transition-all active:scale-95"
                >
                  {isDarkMode ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#1d1d1f] shrink-0" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={scrollToTop}
                  id="scroll-to-top-btn"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7] text-white dark:text-[#1d1d1f] hover:opacity-90 transition-all text-xs font-medium active:scale-95 shrink-0"
                  aria-label="Scroll back to top"
                >
                  <span>Top</span>
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Neat Bottom Bar */}
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6e6e73] dark:text-[#8e8e93]">
            <button
              type="button"
              onClick={handleSecretCopyrightTap}
              className="text-center sm:text-left select-none cursor-default focus:outline-none"
            >
              &copy; {new Date().getFullYear()} {data.personal.name}. All rights reserved.
            </button>
            <span className="text-[11px] opacity-80">
              Designed for clarity &amp; speed
            </span>
          </div>
        </div>
      </Reveal>
    </footer>
  );
};
