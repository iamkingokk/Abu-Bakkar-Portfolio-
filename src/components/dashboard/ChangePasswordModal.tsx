import React, { useEffect, useState } from 'react';
import { X, KeyRound, Eye, EyeOff, AlertCircle, ShieldCheck, Info } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ open, onClose }) => {
  const { adminAuthStatus, changeAdminPassword } = usePortfolio();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswords(false);
    setError(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword.trim()) {
      setError('Please enter your current password.');
      return;
    }
    if (newPassword.trim().length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    if (newPassword.trim() === currentPassword.trim()) {
      setError('New password must be different from your current password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await changeAdminPassword(currentPassword, newPassword);
      if (!result.success) {
        setError(result.error || 'Could not update password.');
        return;
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] glass-card rounded-[1.85rem] p-6 sm:p-7 space-y-5 shadow-2xl border border-white/20 dark:border-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0071e3]/12 dark:bg-[#2997ff]/15 text-[#0071e3] dark:text-[#2997ff] flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="change-password-title"
                className="text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em]"
              >
                Change Admin Password
              </h2>
              <p className="text-xs text-[#6e6e73] dark:text-[#98989d]">
                Update your personal console password
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close change password dialog"
            className="w-8 h-8 rounded-full glass-inset flex items-center justify-center text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {adminAuthStatus.managedByEnv ? (
          <div className="p-4 rounded-2xl bg-[#0071e3]/10 border border-[#0071e3]/25 text-xs text-[#1d1d1f] dark:text-[#e5e5ea] space-y-2 leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[#0071e3] dark:text-[#2997ff]">
              <Info className="w-4 h-4 shrink-0" />
              <span>Managed via Environment Variable</span>
            </div>
            <p className="text-[#52525b] dark:text-[#b4b4bb]">
              Your production password is controlled by{' '}
              <code className="font-mono text-[#1d1d1f] dark:text-white">PORTFOLIO_ADMIN_PASSWORD</code>{' '}
              in Vercel / Environment Variables. Update that secret and redeploy to change it.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-700 dark:text-red-300 text-xs font-medium flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="current-admin-password"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525b] dark:text-[#a1a1a6] pl-1"
              >
                Current Password
              </label>
              <div className="relative">
                <input
                  id="current-admin-password"
                  type={showPasswords ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2 rounded-2xl glass-inset border border-black/[0.08] dark:border-white/[0.12] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => !prev)}
                  aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#6e6e73] dark:text-[#8e8e93] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7] transition-colors"
                >
                  {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="new-admin-password"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525b] dark:text-[#a1a1a6] pl-1"
              >
                New Password
              </label>
              <input
                id="new-admin-password"
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl glass-inset border border-black/[0.08] dark:border-white/[0.12] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="confirm-new-admin-password"
                className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525b] dark:text-[#a1a1a6] pl-1"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-new-admin-password"
                type={showPasswords ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl glass-inset border border-black/[0.08] dark:border-white/[0.12] text-sm text-[#1d1d1f] dark:text-[#f5f5f7] placeholder:text-[#8e8e93] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/40 focus:border-[#0071e3]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-full glass-inset text-xs font-medium text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                id="save-new-admin-password-btn"
                className="h-10 px-5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-50 text-white text-xs font-medium shadow-[0_4px_14px_rgba(0,113,227,0.32)] inline-flex items-center gap-1.5 transition-all"
              >
                {submitting ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
