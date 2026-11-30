import React, { useState } from 'react';
import { Lock, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isAuthorizedOwner } from '../../firebase';
import { usePortfolio } from '../../context/PortfolioContext';
import { SafeImage } from '../common/SafeImage';

export const OwnerLoginPage: React.FC = () => {
  const { data, setCurrentView, showNotification } = usePortfolio();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      if (!isAuthorizedOwner(user)) {
        await signOut(auth);
        setError(
          `Access denied for ${user.email || 'this account'}. Please sign in with the authorized owner Google account.`
        );
        return;
      }

      if (window.location.hash === '#login' || window.location.hash === '#owner') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      setCurrentView('admin');
      showNotification('Signed in to your personal workspace');
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: string }).code) : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setError('Unable to complete Google sign-in right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (window.location.hash === '#login' || window.location.hash === '#owner') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setCurrentView('portfolio');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative z-10">
      <div className="w-full max-w-[400px] space-y-5">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-card text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Portfolio</span>
        </button>

        <div className="glass-card rounded-[2rem] p-6 sm:p-8 space-y-6">
          {/* Identity Header */}
          <div className="text-center space-y-3">
            <div className="relative mx-auto w-16 h-16">
              <SafeImage
                src={data.personal.avatarUrl}
                alt={data.personal.name}
                className="w-16 h-16 rounded-full object-cover ring-2 ring-white/80 dark:ring-white/15 shadow-md"
                fallbackInitials={data.personal.name?.charAt(0) || 'A'}
              />
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#0071e3] text-white flex items-center justify-center shadow-md ring-2 ring-white dark:ring-[#161617]">
                <Lock className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
                Private Access
              </p>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.03em]">
                Personal Sign In
              </h1>
              <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                Sign in with your Google account to manage live profile updates, messages, and review approvals across all devices.
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-700 dark:text-red-300 text-xs font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              id="owner-google-signin-btn"
              className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-50 text-white font-medium text-sm shadow-[0_6px_18px_rgba(0,113,227,0.32)] flex items-center justify-center gap-2.5 transition-all"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Sign in with Google</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
              Protected by cloud authentication &amp; database security rules.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
