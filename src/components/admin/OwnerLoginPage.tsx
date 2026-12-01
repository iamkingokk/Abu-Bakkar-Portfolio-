import React, { useEffect, useState } from 'react';
import {
  Lock,
  ArrowLeft,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { SafeImage } from '../common/SafeImage';

export const OwnerLoginPage: React.FC = () => {
  const {
    data,
    setCurrentView,
    adminAuthStatus,
    refreshAdminStatus,
    setupAdminPassword,
    loginAdmin,
  } = usePortfolio();

  const [email, setEmail] = useState('info.iamabubakkar@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void refreshAdminStatus();
  }, [refreshAdminStatus]);

  const isSetupMode = !adminAuthStatus.loading && adminAuthStatus.requiresSetup;

  const clearHash = () => {
    if (window.location.hash === '#login' || window.location.hash === '#owner' || window.location.hash === '#console') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    if (isSetupMode) {
      if (password.trim().length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = isSetupMode
        ? await setupAdminPassword(trimmedEmail, password)
        : await loginAdmin(trimmedEmail, password);

      if (!result.success) {
        setError(result.error || 'Unable to sign in. Please check your credentials.');
        return;
      }

      clearHash();
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    clearHash();
    setCurrentView('portfolio');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative z-10">
      <div className="w-full max-w-[420px] space-y-5">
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
                Admin Access
              </p>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.03em]">
                {isSetupMode ? 'Set Admin Password' : 'Owner Sign In'}
              </h1>
              <p className="text-xs text-[#6e6e73] dark:text-[#a1a1a6] leading-relaxed">
                {isSetupMode
                  ? 'Choose your personal admin password once to unlock and protect your dashboard.'
                  : 'Sign in with your email and password to manage your portfolio, messages, and reviews.'}
              </p>
            </div>
          </div>

          {adminAuthStatus.onVercel && !adminAuthStatus.databaseConnected && !adminAuthStatus.managedByEnv && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-200 text-xs leading-relaxed">
              <strong className="font-semibold">Connect Database on Vercel:</strong> In Vercel Dashboard, open{' '}
              <strong className="font-semibold">Storage → Create Database → Upstash Redis (Free)</strong> and connect it to this project, then{' '}
              <strong className="font-semibold">Redeploy</strong> so your password, reviews, and edits save permanently.
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-700 dark:text-red-300 text-xs font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {adminAuthStatus.loading ? (
            <div className="py-8 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#0071e3]/30 border-t-[#0071e3] rounded-full animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div className="space-y-1.5">
                <label
                  htmlFor="owner-email"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525b] dark:text-[#a1a1a6] pl-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="owner-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info.iamabubakkar@gmail.com"
                    className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-2xl glass-inset border border-black/[0.08] dark:border-white/[0.12] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label
                  htmlFor="owner-password"
                  className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525b] dark:text-[#a1a1a6] pl-1"
                >
                  {isSetupMode ? 'Create Password' : 'Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="owner-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isSetupMode ? 'Choose a password (min 6 chars)' : 'Enter your password'}
                    className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-2xl glass-inset border border-black/[0.08] dark:border-white/[0.12] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password (First-Time Setup) */}
              {isSetupMode && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="owner-confirm-password"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525b] dark:text-[#a1a1a6] pl-1"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#6e6e73] dark:text-[#8e8e93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="owner-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-2xl glass-inset border border-black/[0.08] dark:border-white/[0.12] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                id="owner-email-signin-btn"
                className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-50 text-white font-medium text-sm shadow-[0_6px_18px_rgba(0,113,227,0.32)] flex items-center justify-center gap-2 transition-all"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{isSetupMode ? 'Save Password & Sign In' : 'Sign In'}</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-[#6e6e73] dark:text-[#8e8e93] leading-relaxed">
                {isSetupMode
                  ? 'Set PORTFOLIO_ADMIN_PASSWORD in Vercel Environment Variables for permanent production login.'
                  : adminAuthStatus.managedByEnv
                    ? 'Use your PORTFOLIO_ADMIN_PASSWORD from Environment Variables.'
                    : 'Protected by server-side password verification.'}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
