import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  Menu,
  X,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Heart,
  Star,
  Mail,
  User,
  Sun,
  Moon,
} from 'lucide-react';
import { SafeImage } from './SafeImage';

export const Header: React.FC = () => {
  const { data, isDarkMode, toggleTheme } = usePortfolio();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 28);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'About', href: '#about', icon: User },
    { name: 'Experience', href: '#experience', icon: Briefcase },
    { name: 'Education', href: '#education', icon: GraduationCap },
    { name: 'Skills', href: '#skills', icon: Wrench },
    { name: 'Projects', href: '#activities', icon: FolderGit2 },
    { name: 'Hobbies', href: '#hobbies', icon: Heart },
    { name: 'Reviews', href: '#reviews', icon: Star },
    { name: 'Contact', href: '#contact', icon: Mail },
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      id="main-app-header"
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        isScrolled || mobileMenuOpen
          ? 'bg-white/68 dark:bg-[#09090d]/72 backdrop-blur-2xl border-b border-white/80 dark:border-white/[0.1] shadow-[0_6px_24px_rgba(15,23,42,0.07)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.5)]'
          : 'bg-transparent border-b border-transparent shadow-none'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            id="header-brand-button"
            className="flex items-center gap-2.5 text-left group focus:outline-none min-w-0"
          >
            <SafeImage
              src={data.personal.avatarUrl}
              fallbackSrc="https://api.dicebear.com/7.x/avataaars/svg?seed=AbuBakkar"
              alt={data.personal.name}
              className="w-8 h-8 rounded-full object-cover shrink-0 bg-white/80 dark:bg-[#1d1d1f] ring-1 ring-black/[0.08] dark:ring-white/[0.15] transition-transform duration-300 group-hover:scale-105"
              fallbackInitials={data.personal.name?.charAt(0) || 'U'}
            />
            <div className="leading-tight min-w-0">
              <div className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em] text-sm group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors truncate">
                {data.personal.name || 'Portfolio'}
              </div>
              <p className="hidden sm:block text-[11px] text-[#52525b] dark:text-[#98989d] truncate max-w-[190px]">
                {data.personal.title || 'Full Stack Architect'}
              </p>
            </div>
          </button>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
          {navLinks.map((link) => (
            <button
              key={link.name}
              type="button"
              onClick={() => handleNavClick(link.href)}
              className="px-3 py-1.5 rounded-full text-[#1d1d1f]/80 dark:text-[#f5f5f7]/80 hover:text-[#1d1d1f] dark:hover:text-white hover:bg-white/65 dark:hover:bg-white/[0.09] transition-all whitespace-nowrap shrink-0"
            >
              {link.name}
            </button>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            id="header-theme-toggle-btn"
            className="flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/60 dark:bg-white/[0.08] hover:bg-white/85 dark:hover:bg-white/[0.15] border border-white/80 dark:border-white/[0.12] text-[#1d1d1f] dark:text-[#f5f5f7] shadow-xs transition-all shrink-0 active:scale-95"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#1d1d1f]" />
            )}
          </button>

          {/* Mobile menu hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            id="header-mobile-menu-toggle"
            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-full text-[#1d1d1f] dark:text-[#f5f5f7] bg-white/60 dark:bg-white/[0.08] hover:bg-white/85 dark:hover:bg-white/[0.15] border border-white/80 dark:border-white/[0.12] focus:outline-none transition-all active:scale-95"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Sheet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/75 dark:border-white/[0.1] bg-white/78 dark:bg-[#0f0f13]/86 backdrop-blur-2xl px-4 pt-4 pb-5 space-y-4 shadow-[0_18px_40px_rgba(15,23,42,0.14)]">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => handleNavClick(link.href)}
                  className="flex items-center gap-2.5 px-3.5 min-h-[44px] rounded-2xl text-left text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] glass-inset active:scale-[0.98] transition-all"
                >
                  <Icon className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                  <span>{link.name}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-black/[0.07] dark:border-white/[0.09] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 flex items-center justify-center gap-2 min-h-[42px] text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] glass-inset rounded-full active:scale-[0.98] transition-all"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Theme</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#1d1d1f]" />
                  <span>Dark Theme</span>
                </>
              )}
            </button>

            {data.personal.email && (
              <a
                href={`mailto:${data.personal.email}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 flex items-center justify-center gap-2 min-h-[42px] text-xs font-medium text-white bg-[#0071e3] rounded-full shadow-xs active:scale-[0.98] transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email Me</span>
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
