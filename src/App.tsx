import React, { useEffect } from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { NotificationToast } from './components/common/NotificationToast';
import { NetworkBackground } from './components/common/NetworkBackground';
import { HeroSection } from './components/portfolio/HeroSection';
import { AboutSection } from './components/portfolio/AboutSection';
import { ExperienceSection } from './components/portfolio/ExperienceSection';
import { EducationSection } from './components/portfolio/EducationSection';
import { SkillsSection } from './components/portfolio/SkillsSection';
import { ActivitiesSection } from './components/portfolio/ActivitiesSection';
import { HobbiesSection } from './components/portfolio/HobbiesSection';
import { ReviewsSection } from './components/portfolio/ReviewsSection';
import { ContactSection } from './components/portfolio/ContactSection';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { OwnerLoginPage } from './components/admin/OwnerLoginPage';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { useTactileFeedback } from './hooks/useTactileFeedback';

const SECRET_HASHES = new Set(['#login', '#owner', '#console']);
const SECRET_PATHS = new Set(['/admin', '/login', '/owner']);

const PortfolioAppContent: React.FC = () => {
  const { currentView, isAdminAuthenticated, openAdminPortal } = usePortfolio();
  useTactileFeedback();

  useEffect(() => {
    const root = document.documentElement;
    if (currentView === 'portfolio') {
      root.classList.add('portfolio-snap-active');
    } else {
      root.classList.remove('portfolio-snap-active');
    }
    return () => {
      root.classList.remove('portfolio-snap-active');
    };
  }, [currentView]);

  // Hidden personal login entry: secret hash (#login / #owner), path (/admin), or Alt/Ctrl+Shift+L
  useEffect(() => {
    const checkSecretRoute = () => {
      const hash = window.location.hash.toLowerCase();
      const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
      if (SECRET_HASHES.has(hash) || SECRET_PATHS.has(path)) {
        openAdminPortal();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        openAdminPortal();
      }
    };

    checkSecretRoute();
    window.addEventListener('hashchange', checkSecretRoute);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkSecretRoute);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openAdminPortal]);

  if (currentView === 'login' || (currentView === 'admin' && !isAdminAuthenticated)) {
    return (
      <div className="min-h-screen overflow-x-clip bg-transparent font-sans text-[#1d1d1f] dark:text-[#f5f5f7] selection:bg-[#0071e3] selection:text-white relative transition-colors duration-200">
        <NetworkBackground />
        <OwnerLoginPage />
        <NotificationToast />
      </div>
    );
  }

  if (currentView === 'admin' && isAdminAuthenticated) {
    return (
      <div className="min-h-screen overflow-x-clip bg-transparent font-sans text-[#1d1d1f] dark:text-[#f5f5f7] selection:bg-[#0071e3] selection:text-white relative transition-colors duration-200">
        <NetworkBackground />
        <div className="relative z-10">
          <DashboardLayout />
        </div>
        <NotificationToast />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-transparent font-sans text-[#1d1d1f] dark:text-[#f5f5f7] selection:bg-[#0071e3] selection:text-white relative transition-colors duration-200">
      {/* Interactive networking dot-to-dot background */}
      <NetworkBackground />

      {/* Navigation */}
      <Header />

      {/* Main Content Sections */}
      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <EducationSection />
        <SkillsSection />
        <ActivitiesSection />
        <HobbiesSection />
        <ReviewsSection />
        <ContactSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Floating Bottom Navigation */}
      <MobileBottomNav />

      {/* Toast Notification System */}
      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <PortfolioAppContent />
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
