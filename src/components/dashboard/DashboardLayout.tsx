import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  LayoutGrid,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Heart,
  Mail,
  Star,
  FileJson,
  Eye,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  KeyRound,
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { OverviewTab } from './tabs/OverviewTab';
import { PersonalInfoTab } from './tabs/PersonalInfoTab';
import { ExperienceTab } from './tabs/ExperienceTab';
import { EducationTab } from './tabs/EducationTab';
import { SkillsTab } from './tabs/SkillsTab';
import { ActivitiesTab } from './tabs/ActivitiesTab';
import { HobbiesTab } from './tabs/HobbiesTab';
import { MessagesTab } from './tabs/MessagesTab';
import { ReviewsTab } from './tabs/ReviewsTab';
import { BackupTab } from './tabs/BackupTab';
import { ChangePasswordModal } from './ChangePasswordModal';

export const DashboardLayout: React.FC = () => {
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const {
    data,
    activeDashboardTab,
    setActiveDashboardTab,
    setCurrentView,
    logoutAdmin,
    adminAuthStatus,
    isDarkMode,
    updateTheme,
  } = usePortfolio();
  const { messages, reviews, personal } = data;
  const unreadCount = messages?.filter((m) => !m.read).length || 0;
  const pendingReviewsCount = reviews?.filter((r) => !r.approved).length || 0;

  const navItems = [
    { id: 'overview', label: 'Overview', fullLabel: 'Overview', icon: LayoutGrid },
    {
      id: 'messages',
      label: 'Inbox',
      fullLabel: 'Messages Inbox',
      icon: Mail,
      badge: unreadCount > 0 ? unreadCount : undefined,
      count: messages?.length || 0,
    },
    {
      id: 'reviews',
      label: 'Reviews',
      fullLabel: 'Review Approvals',
      icon: Star,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : undefined,
      count: reviews?.length || 0,
    },
    { id: 'personal', label: 'Profile', fullLabel: 'Personal Profile', icon: User },
    {
      id: 'experience',
      label: 'Experience',
      fullLabel: 'Work Experience',
      icon: Briefcase,
      count: data.experience.length,
    },
    {
      id: 'education',
      label: 'Education',
      fullLabel: 'Education & Certs',
      icon: GraduationCap,
      count: data.education.length + data.certifications.length,
    },
    { id: 'skills', label: 'Skills', fullLabel: 'Skills & Tools', icon: Wrench },
    {
      id: 'activities',
      label: 'Projects',
      fullLabel: 'Projects & Work',
      icon: FolderGit2,
      count: data.activities.length,
    },
    {
      id: 'hobbies',
      label: 'Hobbies',
      fullLabel: 'Hobbies & Interests',
      icon: Heart,
      count: data.hobbies.length,
    },
    { id: 'backup', label: 'Backup', fullLabel: 'Export & Backup', icon: FileJson },
  ];

  const renderActiveTab = () => {
    switch (activeDashboardTab) {
      case 'overview':
        return <OverviewTab />;
      case 'personal':
        return <PersonalInfoTab />;
      case 'experience':
        return <ExperienceTab />;
      case 'education':
        return <EducationTab />;
      case 'skills':
        return <SkillsTab />;
      case 'activities':
        return <ActivitiesTab />;
      case 'hobbies':
        return <HobbiesTab />;
      case 'messages':
        return <MessagesTab />;
      case 'reviews':
        return <ReviewsTab />;
      case 'backup':
        return <BackupTab />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#1d1d1f] dark:text-[#f5f5f7] flex flex-col font-sans transition-colors duration-200">
      {/* Top Frosted Glass Console Header */}
      <header className="sticky top-0 z-30 bg-white/65 dark:bg-[#0b0b10]/74 backdrop-blur-2xl border-b border-white/75 dark:border-white/[0.1] px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <SafeImage
              src={personal.avatarUrl}
              alt={personal.name}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-[#0071e3]/40 dark:ring-[#2997ff]/40 shrink-0 shadow-xs"
              fallbackInitials={personal.name?.charAt(0) || 'A'}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-[15px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] truncate">
                  Personal Console
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Private</span>
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-[#52525b] dark:text-[#98989d] truncate">
                {personal.name} &middot; Live Portfolio &amp; Inbox Manager
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Light / Dark Segmented Toggle */}
            <div
              className="flex items-center p-0.5 rounded-full glass-inset"
              role="group"
              aria-label="Theme mode selector"
            >
              <button
                type="button"
                onClick={() => updateTheme({ darkMode: false })}
                id="dashboard-light-mode-btn"
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  !isDarkMode
                    ? 'bg-white text-[#1d1d1f] shadow-xs'
                    : 'text-[#8e8e93] hover:text-white'
                }`}
                aria-label="Light mode"
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden sm:inline">Light</span>
              </button>
              <button
                type="button"
                onClick={() => updateTheme({ darkMode: true })}
                id="dashboard-dark-mode-btn"
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  isDarkMode
                    ? 'bg-[#26262c] text-white shadow-xs'
                    : 'text-[#52525b] hover:text-[#1d1d1f]'
                }`}
                aria-label="Dark mode"
              >
                <Moon className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff]" />
                <span className="hidden sm:inline">Dark</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCurrentView('portfolio')}
              id="view-live-portfolio-btn"
              className="flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-[0_4px_14px_rgba(0,113,227,0.32)] transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Site</span>
            </button>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              id="admin-change-password-btn"
              className="flex items-center gap-1.5 h-9 px-3 rounded-full glass-inset hover:bg-[#0071e3]/12 text-[#1d1d1f] dark:text-[#f5f5f7] hover:text-[#0071e3] dark:hover:text-[#2997ff] text-xs font-medium transition-all whitespace-nowrap active:scale-[0.98]"
              title="Change Password"
              aria-label="Change Password"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Password</span>
            </button>

            <button
              type="button"
              onClick={() => void logoutAdmin()}
              id="admin-sign-out-btn"
              className="flex items-center gap-1.5 h-9 px-3 rounded-full glass-inset hover:bg-red-500/15 text-[#1d1d1f] dark:text-[#f5f5f7] hover:text-red-600 dark:hover:text-red-400 hover:border-red-500/30 text-xs font-medium transition-all whitespace-nowrap active:scale-[0.98]"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Swipeable Frosted Pill Nav (< lg) */}
      <div className="lg:hidden sticky top-[61px] z-20 bg-white/55 dark:bg-[#09090e]/70 backdrop-blur-xl border-b border-white/60 dark:border-white/[0.08] px-3 py-2.5 overflow-x-auto no-scrollbar">
        <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeDashboardTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveDashboardTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all shrink-0 active:scale-95 ${
                  isActive
                    ? 'bg-[#0071e3] text-white shadow-[0_4px_14px_rgba(0,113,227,0.35)]'
                    : 'glass-card text-[#3a3a40] dark:text-[#b4b4bb]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
                      isActive ? 'bg-white/25 text-white' : 'bg-[#0071e3] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 pb-12 space-y-5">
        {adminAuthStatus.onVercel && !adminAuthStatus.databaseConnected && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs sm:text-[13px] leading-relaxed">
            <strong className="font-semibold">Database not connected on Vercel yet:</strong> Changes (like deleting or unpublishing reviews) will reset on serverless reload until you connect{' '}
            <strong className="font-semibold">Upstash Redis (Free)</strong> under{' '}
            <strong className="font-semibold">Vercel Dashboard → Storage → Create Database</strong> and{' '}
            <strong className="font-semibold">Redeploy</strong>.
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* Desktop Frosted Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 glass-card rounded-[1.75rem] p-3.5 space-y-1 sticky top-24">
            <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6e6e73] dark:text-[#8e8e93]">
              Workspace
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeDashboardTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveDashboardTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-[#0071e3] text-white shadow-[0_4px_16px_rgba(0,113,227,0.32)]'
                      : 'text-[#3a3a40] dark:text-[#b4b4bb] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-black/[0.045] dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-[#0071e3] dark:text-[#2997ff]'
                      }`}
                    />
                    <span className="truncate">{item.fullLabel}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.badge ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500 text-white shadow-xs">
                        {item.badge}
                      </span>
                    ) : typeof item.count === 'number' ? (
                      <span
                        className={`text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'glass-inset text-[#52525b] dark:text-[#98989d]'
                        }`}
                      >
                        {item.count}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Frosted Glass Content Panel */}
          <main className="lg:col-span-9 glass-card rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-7 lg:p-8 min-h-[560px]">
            {renderActiveTab()}
          </main>
        </div>
      </div>
      <ChangePasswordModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
  );
};
