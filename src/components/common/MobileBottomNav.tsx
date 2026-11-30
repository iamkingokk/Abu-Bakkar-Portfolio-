import React, { useEffect, useState } from 'react';
import { Home, Briefcase, Wrench, FolderGit2, Mail } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'hero', label: 'Home', href: '#hero', icon: Home },
  { id: 'experience', label: 'Work', href: '#experience', icon: Briefcase },
  { id: 'skills', label: 'Skills', href: '#skills', icon: Wrench },
  { id: 'activities', label: 'Projects', href: '#activities', icon: FolderGit2 },
  { id: 'contact', label: 'Contact', href: '#contact', icon: Mail },
];

export const MobileBottomNav: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    const sectionIds = ['hero', 'about', 'experience', 'education', 'skills', 'activities', 'hobbies', 'reviews', 'contact'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      let current = 'hero';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          if (id === 'about') current = 'hero';
          else if (id === 'education') current = 'experience';
          else if (id === 'hobbies' || id === 'reviews') current = 'activities';
          else current = id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleJump = (href: string, id: string) => {
    setActiveId(id);
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-3 inset-x-3 z-40 pointer-events-none pb-[env(safe-area-inset-bottom)]"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-full glass-card px-1.5 py-1.5 grid grid-cols-5 gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleJump(item.href, item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full transition-all duration-200 ${
                isActive
                  ? 'bg-[#0071e3]/15 dark:bg-[#2997ff]/20 text-[#0071e3] dark:text-[#2997ff]'
                  : 'text-[#52525b] dark:text-[#a1a1a6] active:scale-95'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="text-[10px] font-medium leading-none tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
