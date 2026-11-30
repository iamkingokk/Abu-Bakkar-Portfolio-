import React, { useState } from 'react';
import { usePortfolio } from '../../../context/PortfolioContext';
import {
  Star,
  CheckCircle2,
  Clock,
  EyeOff,
  Trash2,
  Building2,
  Calendar,
  ShieldCheck,
} from 'lucide-react';
import { SafeImage } from '../../common/SafeImage';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'R';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const ReviewsTab: React.FC = () => {
  const { data, setReviewApproval, deleteReview } = usePortfolio();
  const reviews = data.reviews || [];

  const pendingCount = reviews.filter((r) => !r.approved).length;
  const approvedCount = reviews.filter((r) => r.approved).length;
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>(
    pendingCount > 0 ? 'pending' : 'all'
  );

  const filteredReviews = reviews.filter((r) => {
    if (filter === 'pending') return !r.approved;
    if (filter === 'approved') return r.approved;
    return true;
  });

  const avgApprovedRating =
    approvedCount > 0
      ? (
          reviews
            .filter((r) => r.approved)
            .reduce((sum, r) => sum + (r.rating || 5), 0) / approvedCount
        ).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      {/* Header & Filter Segmented Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/[0.08] dark:border-white/[0.1] pb-4">
        <div>
          <h2 className="text-xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] flex items-center gap-2">
            <span>Review Approvals</span>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500 text-white">
                {pendingCount} pending
              </span>
            )}
          </h2>
          <p className="text-xs text-[#52525b] dark:text-[#98989d] mt-1">
            Visitor reviews stay hidden until you approve them. Approved reviews appear immediately on your profile.
          </p>
        </div>

        <div className="flex items-center p-1 rounded-full glass-inset text-xs font-medium self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 rounded-full transition-all ${
              filter === 'pending'
                ? 'bg-[#0071e3] text-white shadow-xs'
                : 'text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('approved')}
            className={`px-3 py-1.5 rounded-full transition-all ${
              filter === 'approved'
                ? 'bg-[#0071e3] text-white shadow-xs'
                : 'text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
            }`}
          >
            Published ({approvedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-full transition-all ${
              filter === 'all'
                ? 'bg-[#0071e3] text-white shadow-xs'
                : 'text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
            }`}
          >
            All ({reviews.length})
          </button>
        </div>
      </div>

      {/* Quick Stats Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-inset rounded-2xl p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-[#52525b] dark:text-[#98989d] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Pending</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold font-mono tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7] mt-1">
            {pendingCount}
          </div>
        </div>
        <div className="glass-inset rounded-2xl p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-[#52525b] dark:text-[#98989d] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Published</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold font-mono tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7] mt-1">
            {approvedCount}
          </div>
        </div>
        <div className="glass-inset rounded-2xl p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-[#52525b] dark:text-[#98989d] flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Avg Rating</span>
          </div>
          <div className="text-xl sm:text-2xl font-semibold font-mono tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7] mt-1">
            {avgApprovedRating}
          </div>
        </div>
      </div>

      {/* Review Moderation Cards */}
      {filteredReviews.length === 0 ? (
        <div className="glass-inset rounded-[1.5rem] p-10 text-center space-y-2.5">
          <div className="w-11 h-11 rounded-2xl glass-card mx-auto flex items-center justify-center text-[#0071e3] dark:text-[#2997ff]">
            <Star className="w-5 h-5" />
          </div>
          <div className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
            {filter === 'pending' ? 'No pending reviews waiting' : 'No reviews in this view'}
          </div>
          <p className="text-xs text-[#6e6e73] dark:text-[#8e8e93] max-w-sm mx-auto leading-relaxed">
            {filter === 'pending'
              ? 'All submitted reviews have been moderated. New visitor submissions will show up here for your approval.'
              : 'When visitors leave feedback on your portfolio, you can approve, hide, or delete them from here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredReviews.map((review) => (
            <div
              key={review.id}
              className={`rounded-2xl sm:rounded-[1.5rem] p-4 sm:p-5 border transition-all space-y-3.5 ${
                review.approved
                  ? 'glass-inset border-black/[0.06] dark:border-white/[0.08]'
                  : 'bg-amber-500/[0.07] dark:bg-amber-500/[0.1] border-amber-500/30'
              }`}
            >
              {/* Top Row: Reviewer Info + Status Pill */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  {review.avatarUrl ? (
                    <SafeImage
                      src={review.avatarUrl}
                      alt={review.name}
                      className="w-11 h-11 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.15] shrink-0 mt-0.5"
                      fallbackInitials={getInitials(review.name)}
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#0071e3]/12 dark:bg-[#2997ff]/18 text-[#0071e3] dark:text-[#2997ff] border border-[#0071e3]/20 dark:border-[#2997ff]/25 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                      {getInitials(review.name)}
                    </div>
                  )}

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {review.name}
                      </h3>
                      {review.approved ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Published</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                          <Clock className="w-3 h-3" />
                          <span>Pending Approval</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#52525b] dark:text-[#98989d]">
                      <span>{review.role || 'Client / Colleague'}</span>
                      {review.company && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-[#0071e3] dark:text-[#2997ff]" />
                          <span>{review.company}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rating Stars */}
                <div className="flex items-center gap-0.5 shrink-0">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= review.rating
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-[#8e8e93]/35 dark:text-white/15'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Comment Body */}
              <div className="p-3.5 rounded-xl bg-white/60 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.06] text-[13px] text-[#27272a] dark:text-[#e5e5ea] leading-relaxed whitespace-pre-wrap">
                &ldquo;{review.comment}&rdquo;
              </div>

              {/* Moderation Controls */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {review.approved ? (
                  <button
                    type="button"
                    onClick={() => void setReviewApproval(review.id, false)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-card hover:bg-amber-500/15 text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7] hover:text-amber-700 dark:hover:text-amber-300 transition-all active:scale-95"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide from Profile</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void setReviewApproval(review.id, true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-[0_4px_14px_rgba(16,185,129,0.3)] transition-all active:scale-95"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve &amp; Publish</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => void deleteReview(review.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-card hover:bg-red-500/15 text-xs font-medium text-red-600 dark:text-red-400 hover:border-red-500/30 transition-all active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
