import React from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import {
  Briefcase,
  Wrench,
  FolderGit2,
  Mail,
  CheckCircle2,
  ArrowUpRight,
  User,
  GraduationCap,
  Heart,
  FileJson,
  MapPin,
  Star,
} from 'lucide-react';
import { SafeImage } from '../../common/SafeImage';

export const OverviewTab: React.FC = () => {
  const { data, setActiveDashboardTab } = usePortfolio();
  const { personal, experience, education, certifications, skills, activities, hobbies, messages, reviews } = data;

  const totalSkills = skills.reduce((acc, cat) => acc + cat.skills.length, 0);
  const unreadMessages = messages?.filter((m) => !m.read).length || 0;
  const pendingReviews = reviews?.filter((r) => !r.approved).length || 0;
  const approvedReviewsCount = reviews?.filter((r) => r.approved).length || 0;

  const checks = [
    Boolean(personal.name),
    Boolean(personal.title),
    Boolean(personal.bio),
    Boolean(personal.avatarUrl),
    Boolean(personal.email),
    experience.length > 0,
    education.length > 0,
    certifications.length > 0,
    totalSkills >= 5,
    activities.length > 0,
    hobbies.length > 0,
  ];
  const completeness = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const summaryCards = [
    {
      title: 'Inbox Messages',
      count: messages?.length || 0,
      badge: unreadMessages > 0 ? `${unreadMessages} unread` : undefined,
      tab: 'messages',
      icon: Mail,
      accent: 'text-[#0071e3] dark:text-[#2997ff]',
    },
    {
      title: 'Reviews',
      count: approvedReviewsCount,
      badge: pendingReviews > 0 ? `${pendingReviews} pending` : undefined,
      tab: 'reviews',
      icon: Star,
      accent: 'text-amber-500 dark:text-amber-400',
    },
    {
      title: 'Skills & Tools',
      count: totalSkills,
      tab: 'skills',
      icon: Wrench,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Projects',
      count: activities.length,
      tab: 'activities',
      icon: FolderGit2,
      accent: 'text-sky-600 dark:text-sky-400',
    },
  ];

  const quickShortcuts = [
    { tab: 'reviews', title: 'Review Approvals', desc: pendingReviews > 0 ? `${pendingReviews} awaiting your approval` : 'Approve, hide, or manage reviews', icon: Star },
    { tab: 'personal', title: 'Personal Profile', desc: 'Name, bio, photo, email & socials', icon: User },
    { tab: 'experience', title: 'Work Experience', desc: 'Roles, highlights & timeline', icon: Briefcase },
    { tab: 'education', title: 'Education & Certs', desc: 'Degrees & verified credentials', icon: GraduationCap },
    { tab: 'skills', title: 'Skills & Tools', desc: 'Categories, bars & tool stack', icon: Wrench },
    { tab: 'activities', title: 'Projects & Demos', desc: 'Banners, tags & live demo URLs', icon: FolderGit2 },
    { tab: 'hobbies', title: 'Hobbies & Interests', desc: 'Personal passions & details', icon: Heart },
    { tab: 'backup', title: 'JSON Backup', desc: 'Export or restore all data', icon: FileJson },
  ];

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Apple Frosted Hero Profile Banner */}
      <div className="relative overflow-hidden rounded-[1.5rem] glass-inset p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#0071e3]/15 dark:bg-[#2997ff]/18 blur-3xl"
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <SafeImage
              src={personal.avatarUrl}
              alt={personal.name}
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl object-cover ring-2 ring-white/80 dark:ring-white/15 shadow-md shrink-0"
              fallbackInitials={personal.name?.charAt(0) || 'A'}
            />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.03em] truncate">
                  {personal.name || 'Your Name'}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-medium bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3" />
                  Synced
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#3a3a40] dark:text-[#b4b4bb] font-medium truncate">
                {personal.title}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[#52525b] dark:text-[#98989d]">
                {personal.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#0071e3] dark:text-[#2997ff]" />
                    <span>{personal.location}</span>
                  </span>
                )}
                {personal.email && <span className="font-mono">{personal.email}</span>}
              </div>
            </div>
          </div>

          {/* Profile Strength Meter */}
          <div className="w-full md:w-60 glass-card rounded-2xl p-4 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#52525b] dark:text-[#a1a1a6]">Profile Readiness</span>
              <span className="font-mono font-semibold tabular-nums text-[#0071e3] dark:text-[#2997ff]">
                {completeness}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0071e3] to-[#38bdf8] transition-all duration-500"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="text-[11px] text-[#6e6e73] dark:text-[#8e8e93]">
              Edits sync to your live site &amp; PDF resume
            </p>
          </div>
        </div>
      </div>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.tab}
              type="button"
              onClick={() => setActiveDashboardTab(card.tab)}
              className="glass-inset hover:bg-white/75 dark:hover:bg-white/[0.09] hover:border-[#0071e3]/35 dark:hover:border-[#2997ff]/35 rounded-2xl p-4 sm:p-5 text-left transition-all duration-200 group active:scale-[0.98]"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl glass-card flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
                {card.badge ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500 text-white">
                    {card.badge}
                  </span>
                ) : (
                  <ArrowUpRight className="w-4 h-4 text-[#8e8e93] opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
              <div className="text-2xl font-semibold font-mono tabular-nums tracking-[-0.03em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                {card.count}
              </div>
              <div className="text-xs font-medium text-[#52525b] dark:text-[#a1a1a6] mt-0.5 truncate">
                {card.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Two-Column Action Grid: Recent Messages & Quick Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Recent Inquiries (Highlighted for fast owner access) */}
        <div className="lg:col-span-5 glass-inset rounded-[1.5rem] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em] flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
              <span>Recent Messages</span>
            </h3>
            <button
              type="button"
              onClick={() => setActiveDashboardTab('messages')}
              className="text-xs font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
            >
              Open Inbox ({messages?.length || 0})
            </button>
          </div>

          {messages && messages.length > 0 ? (
            <div className="space-y-2.5">
              {messages.slice(0, 4).map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setActiveDashboardTab('messages')}
                  className={`w-full text-left p-3.5 rounded-2xl transition-all border ${
                    msg.read
                      ? 'bg-white/50 dark:bg-white/[0.04] border-black/[0.06] dark:border-white/[0.08] hover:border-[#0071e3]/30'
                      : 'bg-[#0071e3]/[0.08] dark:bg-[#2997ff]/[0.12] border-[#0071e3]/25 dark:border-[#2997ff]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!msg.read && (
                        <span className="w-2 h-2 rounded-full bg-[#0071e3] dark:bg-[#2997ff] shrink-0" />
                      )}
                      <span className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] truncate">
                        {msg.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#6e6e73] dark:text-[#8e8e93] shrink-0">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[#0071e3] dark:text-[#2997ff] truncate mt-1">
                    {msg.subject || msg.category}
                  </div>
                  <p className="text-[11.5px] text-[#52525b] dark:text-[#a1a1a6] line-clamp-2 mt-0.5 leading-snug">
                    {msg.message}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center space-y-2">
              <div className="w-10 h-10 rounded-full glass-card mx-auto flex items-center justify-center text-[#8e8e93]">
                <Mail className="w-4 h-4" />
              </div>
              <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] max-w-[230px] mx-auto leading-relaxed">
                No visitor messages yet. New contact form inquiries will appear right here.
              </p>
            </div>
          )}
        </div>

        {/* Quick Content Shortcuts */}
        <div className="lg:col-span-7 glass-inset rounded-[1.5rem] p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em] flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
            <span>Quick Editors</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {quickShortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => setActiveDashboardTab(item.tab)}
                  className="p-3.5 rounded-2xl bg-white/55 dark:bg-white/[0.04] hover:bg-white/85 dark:hover:bg-white/[0.09] border border-black/[0.06] dark:border-white/[0.08] hover:border-[#0071e3]/35 dark:hover:border-[#2997ff]/35 text-left transition-all flex items-start gap-3 group active:scale-[0.98]"
                >
                  <div className="w-8 h-8 rounded-xl glass-inset text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#52525b] dark:text-[#98989d] mt-0.5 leading-snug">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
