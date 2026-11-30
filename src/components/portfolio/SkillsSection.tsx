import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Code2,
  Sparkles,
  PenTool,
  Image as ImageIcon,
  Film,
  Scissors,
  FileSpreadsheet,
  Cloud,
  Users,
  MessageSquare,
  FolderSync,
  Server,
  Network,
  Cable,
  Wrench,
  Layers,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SkillCategory } from '../../types';
import { Reveal } from '../common/Reveal';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DAILY_TOOLS = [
  { name: 'VS Code', role: 'Code Editor', group: 'Dev', icon: Code2 },
  { name: 'Antigravity', role: 'AI Dev Platform', group: 'Dev', icon: Sparkles },
  { name: 'Adobe Illustrator', role: 'Vector & Branding', group: 'Design', icon: PenTool },
  { name: 'Adobe Photoshop', role: 'Photo & Graphics', group: 'Design', icon: ImageIcon },
  { name: 'Filmora', role: 'Video Editing', group: 'Video', icon: Film },
  { name: 'CapCut', role: 'Short-Form Video', group: 'Video', icon: Scissors },
  { name: 'MS Office', role: 'Excel, Word & PPT', group: 'Office', icon: FileSpreadsheet },
  { name: 'Google Workspace', role: 'Docs, Sheets & Drive', group: 'Office', icon: Cloud },
  { name: 'Microsoft Teams', role: 'Team Collaboration', group: 'Comms', icon: Users },
  { name: 'Discord', role: 'Community & Voice', group: 'Comms', icon: MessageSquare },
  { name: 'FileZilla', role: 'FTP & File Transfer', group: 'Server', icon: FolderSync },
  { name: 'Webmin', role: 'Linux Server Admin', group: 'Server', icon: Server },
];

const EXTRA_HANDS_ON_SKILLS = [
  {
    title: 'Networking Setup & Structured Cabling',
    tag: 'Infrastructure',
    icon: Network,
    description:
      'End-to-end planning, organizing, and configuring office and ISP networks—including routers, switches, clean patch cabling, IP cameras, and hardware diagnostics.',
    points: [
      'Complete office & ISP network layout organization',
      'Router, switch, desktop, printer & IP camera setup',
      'Clean cable management and fault troubleshooting',
    ],
  },
  {
    title: 'Optical Fiber Splicing & Jointing',
    tag: 'Field Technical',
    icon: Cable,
    description:
      'Hands-on optical fiber jointing and line restoration to keep broadband and office connectivity stable with minimal signal loss.',
    points: [
      'Precision optical fiber core jointing & termination',
      'Fiber line restoration and continuity verification',
      'High-uptime ISP & client link maintenance',
    ],
  },
];

interface AnimatedSkillCategoryCardProps {
  cat: SkillCategory;
  cardIndex: number;
}

const AnimatedSkillCategoryCard: React.FC<AnimatedSkillCategoryCardProps> = ({ cat, cardIndex }) => {
  const prefersReducedMotion = useReducedMotion();
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({
    threshold: 0.14,
    rootMargin: '0px 0px -30px 0px',
    once: true,
    disabled: Boolean(prefersReducedMotion),
  });

  const shouldFill = Boolean(prefersReducedMotion) || isVisible;

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
      animate={shouldFill ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
      transition={{ duration: 0.65, delay: Math.min(cardIndex * 0.07, 0.2), ease: APPLE_EASE }}
      className="h-full"
    >
      <div className="glass-card hover:bg-white/70 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-8 space-y-5 sm:space-y-6 h-full transition-colors duration-300">
        <div className="flex items-baseline justify-between pb-3.5 border-b border-black/[0.07] dark:border-white/[0.09]">
          <h3 className="text-[1.02rem] sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-snug">
            {cat.category}
          </h3>
          <span className="text-[11.5px] sm:text-xs font-mono tabular-nums text-[#6e6e73] dark:text-[#98989d]">
            {cat.skills.length} items
          </span>
        </div>

        <div className="space-y-4 sm:space-y-5">
          {cat.skills.map((skill, sIdx) => {
            const clampedLevel = Math.min(100, Math.max(0, skill.level));
            return (
              <div key={skill.id} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-1.5 min-w-0">
                    <span className="text-[13px] sm:text-sm font-medium tracking-[-0.012em] leading-snug text-[#1d1d1f] dark:text-[#f5f5f7] truncate">
                      {skill.name}
                    </span>
                    {skill.featured && (
                      <span className="text-[11px] font-medium text-[#0071e3] dark:text-[#2997ff] shrink-0">
                        &middot; Core
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 text-xs shrink-0">
                    {skill.levelLabel && (
                      <span className="hidden sm:inline text-[#6e6e73] dark:text-[#98989d] text-[11px]">
                        {skill.levelLabel}
                      </span>
                    )}
                    <motion.span
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                      animate={shouldFill ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.16 + sIdx * 0.08,
                        ease: APPLE_EASE,
                      }}
                      className="font-mono tabular-nums font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                    >
                      {clampedLevel}%
                    </motion.span>
                  </div>
                </div>

                {/* Animated Progress Line Bar */}
                <div className="w-full h-2 rounded-full bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden p-[1px]">
                  <motion.div
                    initial={prefersReducedMotion ? { width: `${clampedLevel}%` } : { width: '0%' }}
                    animate={shouldFill ? { width: `${clampedLevel}%` } : { width: '0%' }}
                    transition={{
                      duration: 0.95,
                      delay: 0.12 + sIdx * 0.09,
                      ease: APPLE_EASE,
                    }}
                    className="relative h-full rounded-full bg-gradient-to-r from-[#0071e3] via-[#0a84ff] to-[#38bdf8] dark:from-[#0a84ff] dark:via-[#2997ff] dark:to-[#64d2ff] shadow-[0_0_12px_rgba(0,113,227,0.38)]"
                  >
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/90 shadow-[0_0_6px_rgba(255,255,255,0.95)]" />
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export const SkillsSection: React.FC = () => {
  const { data } = usePortfolio();
  const { skills: skillCategories } = data;
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const allSkills =
    skillCategories?.flatMap((cat) =>
      cat.skills.map((s) => ({ ...s, categoryName: cat.category, categoryId: cat.id }))
    ) || [];

  const displayedCategories =
    activeCategory === 'all'
      ? skillCategories
      : skillCategories?.filter((c) => c.id === activeCategory);

  return (
    <section
      id="skills"
      className="snap-start scroll-mt-14 py-16 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-transparent transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* Section Header + Horizontally Scrollable Mobile Segmented Control */}
        <div>
          <Reveal
            variant="fade-up"
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-8 mb-9 sm:mb-12"
          >
            <div className="max-w-xl space-y-2 sm:space-y-3">
              <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
                Capabilities
              </p>
              <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
                Skills and core competencies.
              </h2>
              <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
                Hands-on expertise across networking &amp; optical fiber, IT operations, server &amp; dev tools, creative design, and finance administration.
              </p>
            </div>

            {/* Single-row swipeable frosted segmented bar on mobile */}
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
              <div className="inline-flex items-center gap-1 p-1 rounded-2xl glass-card whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                    activeCategory === 'all'
                      ? 'bg-[#0071e3] text-white shadow-[0_2px_10px_rgba(0,113,227,0.3)]'
                      : 'text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
                  }`}
                >
                  All ({allSkills.length})
                </button>

                {skillCategories?.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                      activeCategory === cat.id
                        ? 'bg-[#0071e3] text-white shadow-[0_2px_10px_rgba(0,113,227,0.3)]'
                        : 'text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
                    }`}
                  >
                    {cat.category}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Categories Grid with Scroll-Triggered Animated Progress Line Bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {displayedCategories?.map((cat, idx) => (
              <AnimatedSkillCategoryCard key={`${activeCategory}-${cat.id}`} cat={cat} cardIndex={idx} />
            ))}
          </div>
        </div>

        {/* Dedicated Block 1: Tools & Software I Use */}
        <Reveal variant="fade-up" delay={0.05}>
          <div className="glass-card rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-black/[0.07] dark:border-white/[0.09]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0071e3] dark:text-[#2997ff]">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Daily Toolkit</span>
                </div>
                <h3 className="text-[1.15rem] sm:text-2xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.03em] leading-snug">
                  Tools &amp; Software I Use
                </h3>
              </div>
              <span className="text-xs font-mono text-[#6e6e73] dark:text-[#98989d]">
                {DAILY_TOOLS.length} Active Platforms
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
              {DAILY_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.name}
                    className="glass-inset hover:bg-white/75 dark:hover:bg-white/[0.09] hover:border-[#0071e3]/35 dark:hover:border-[#2997ff]/35 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 transition-all duration-200 group"
                  >
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl glass-card text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                      <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] sm:text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.015em] truncate">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-[#52525b] dark:text-[#98989d] truncate">
                        {tool.role}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Dedicated Block 2: Extra Hands-On Field Skills */}
        <Reveal variant="fade-up" delay={0.08}>
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0071e3] dark:text-[#2997ff]">
              <Wrench className="w-3.5 h-3.5" />
              <span>Extra Practical &amp; Field Skills</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {EXTRA_HANDS_ON_SKILLS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="glass-card hover:bg-white/70 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-7 space-y-4 transition-all duration-300"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#0071e3]/12 dark:bg-[#2997ff]/18 text-[#0071e3] dark:text-[#2997ff] border border-[#0071e3]/20 dark:border-[#2997ff]/25 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#0071e3] dark:text-[#2997ff]">
                          {item.tag}
                        </span>
                        <h3 className="text-[1.02rem] sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-snug mt-0.5">
                          {item.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-[13px] sm:text-[14px] text-[#3a3a40] dark:text-[#c7c7cc] tracking-[-0.006em] leading-[1.58]">
                      {item.description}
                    </p>

                    <ul className="space-y-1.5 pt-3 border-t border-black/[0.07] dark:border-white/[0.09]">
                      {item.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-[12.5px] sm:text-[13px] text-[#3a3a40] dark:text-[#b4b4bb] leading-[1.52]"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0071e3] dark:bg-[#2997ff] mt-[7px] shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
