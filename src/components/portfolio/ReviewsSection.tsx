import React, { useState, useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  Star,
  Quote,
  MessageSquarePlus,
  Send,
  CheckCircle2,
  X,
  ShieldCheck,
  AlertCircle,
  Camera,
  Trash2,
  Crop,
} from 'lucide-react';
import { Reveal } from '../common/Reveal';
import { SafeImage } from '../common/SafeImage';
import { PhotoCropModal } from '../common/PhotoCropModal';

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8MB pre-crop

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'R';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const ReviewsSection: React.FC = () => {
  const { data, submitReview } = usePortfolio();
  const approvedReviews = (data.reviews || []).filter((r) => r.approved === true);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [originalUploadSrc, setOriginalUploadSrc] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const avgRating =
    approvedReviews.length > 0
      ? (
          approvedReviews.reduce((sum, item) => sum + (item.rating || 5), 0) /
          approvedReviews.length
        ).toFixed(1)
      : '5.0';

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setErrorMsg('Please select a JPG, PNG, or WebP photo.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg('Please choose an image smaller than 8 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        setOriginalUploadSrc(result);
        setCropSource(result);
      } else {
        setErrorMsg('Could not read this image. Please try another photo.');
      }
    };
    reader.onerror = () => {
      setErrorMsg('Could not read this image. Please try another photo.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (comment.trim().length < 10) {
      setErrorMsg('Please write at least 10 characters for your review.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitReview({
        name: name.trim(),
        role: role.trim(),
        company: company.trim(),
        avatarUrl: avatarUrl || undefined,
        rating,
        comment: comment.trim(),
      });

      if (!result.success) {
        setErrorMsg(result.error || 'Could not submit your review. Please try again.');
        return;
      }

      setName('');
      setRole('');
      setCompany('');
      setAvatarUrl('');
      setOriginalUploadSrc(null);
      setRating(5);
      setComment('');
      setSubmittedNotice(true);
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="snap-start scroll-mt-14 py-16 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-transparent relative transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Write a Review CTA */}
        <Reveal
          variant="fade-up"
          className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9 sm:mb-14"
        >
          <div className="max-w-2xl space-y-2 sm:space-y-3">
            <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
              Reviews &amp; Testimonials
            </p>
            <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
              Words from colleagues &amp; clients.
            </h2>
            <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
              Verified feedback from people I have collaborated with across IT operations, networking, design, and community leadership.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {approvedReviews.length > 0 && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-card text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-mono font-semibold tabular-nums">{avgRating}</span>
                <span className="text-[#6e6e73] dark:text-[#98989d]">
                  ({approvedReviews.length} {approvedReviews.length === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            )}

            <button
              type="button"
              id="toggle-review-form-btn"
              onClick={() => {
                setShowForm((prev) => !prev);
                setErrorMsg('');
                if (!showForm) setSubmittedNotice(false);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.3)] transition-all active:scale-[0.98]"
            >
              {showForm ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>Write a Review</span>
                </>
              )}
            </button>
          </div>
        </Reveal>

        {/* Submission Received Confirmation Banner */}
        {submittedNotice && (
          <Reveal variant="scale-in" className="mb-8">
            <div className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-emerald-500/30 bg-emerald-500/[0.08] flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Thank you! Your review is awaiting approval.
                </h3>
                <p className="text-xs text-[#52525b] dark:text-[#a1a1a6] mt-0.5 leading-relaxed">
                  Once reviewed and approved by {data.personal.name}, it will appear publicly on this profile.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedNotice(false)}
                className="p-1.5 rounded-full text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
                aria-label="Dismiss notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        )}

        {/* Expandable Frosted-Glass Review Submission Form */}
        {showForm && (
          <Reveal variant="scale-in" className="mb-10">
            <div className="glass-card rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-7 lg:p-8 max-w-3xl mx-auto">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em]">
                    Share Your Experience
                  </h3>
                  <p className="text-xs text-[#52525b] dark:text-[#a1a1a6] mt-0.5">
                    Worked with {data.personal.name}? Leave a review below.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-inset text-[11px] font-medium text-[#52525b] dark:text-[#a1a1a6] shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff]" />
                  <span>Published after approval</span>
                </span>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/12 border border-red-500/25 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Profile Photo Picker + Interactive Star Rating Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Optional Profile Photo Upload */}
                  <div className="p-3.5 rounded-2xl glass-inset flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt="Profile preview"
                          className="w-14 h-14 rounded-full object-cover ring-2 ring-[#0071e3]/35 dark:ring-[#2997ff]/40 shadow-xs"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-[#0071e3]/12 dark:bg-[#2997ff]/18 text-[#0071e3] dark:text-[#2997ff] border border-[#0071e3]/20 dark:border-[#2997ff]/25 flex items-center justify-center text-sm font-semibold">
                          {name.trim() ? getInitials(name) : <Camera className="w-5 h-5" />}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="text-xs font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                        Profile Photo{' '}
                        <span className="text-[11px] font-normal text-[#6e6e73] dark:text-[#8e8e93]">
                          (Optional)
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          id="review-photo-input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handlePhotoChange}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-card hover:border-[#0071e3]/40 text-[11.5px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] transition-all active:scale-95"
                        >
                          <Camera className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff]" />
                          <span>{avatarUrl ? 'Change' : 'Upload Photo'}</span>
                        </button>

                        {avatarUrl && (
                          <button
                            type="button"
                            onClick={() => setCropSource(originalUploadSrc || avatarUrl)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full glass-card hover:border-[#0071e3]/40 text-[11px] font-medium text-[#0071e3] dark:text-[#2997ff] transition-colors"
                          >
                            <Crop className="w-3 h-3" />
                            <span>Crop</span>
                          </button>
                        )}

                        {avatarUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setAvatarUrl('');
                              setOriginalUploadSrc(null);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full hover:bg-red-500/15 text-[11px] font-medium text-red-600 dark:text-red-400 transition-colors"
                            aria-label="Remove uploaded photo"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Star Rating Selector */}
                  <div className="p-3.5 rounded-2xl glass-inset flex flex-col justify-center gap-1.5">
                    <span className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]">
                      Your Rating <span className="text-[#0071e3] dark:text-[#2997ff]">*</span>
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Star rating">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = (hoverRating || rating) >= star;
                          return (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              aria-label={`Rate ${star} out of 5 stars`}
                              className="p-1 rounded-lg transition-transform hover:scale-110 active:scale-95 focus:outline-none"
                            >
                              <Star
                                className={`w-6 h-6 transition-colors ${
                                  active
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-[#8e8e93]/50 dark:text-white/25'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-xs font-medium text-[#52525b] dark:text-[#a1a1a6] shrink-0">
                        {RATING_LABELS[hoverRating || rating]}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="review-name"
                      className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                    >
                      Your Name <span className="text-[#0071e3] dark:text-[#2997ff]">*</span>
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="review-role"
                      className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                    >
                      Role / Title
                    </label>
                    <input
                      id="review-role"
                      type="text"
                      maxLength={100}
                      placeholder="e.g. Manager, Client"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="review-company"
                      className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                    >
                      Company / Organization
                    </label>
                    <input
                      id="review-company"
                      type="text"
                      maxLength={100}
                      placeholder="Optional"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="review-comment"
                    className="text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7]"
                  >
                    Your Review <span className="text-[#0071e3] dark:text-[#2997ff]">*</span>
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    rows={4}
                    maxLength={1500}
                    placeholder="Share your thoughts on working together, technical quality, or communication..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl glass-inset text-[#1d1d1f] dark:text-[#f5f5f7] text-base sm:text-sm placeholder-[#6e6e73] dark:placeholder-[#8e8e93] focus:outline-none focus:border-[#0071e3] dark:focus:border-[#2997ff] focus:ring-2 focus:ring-[#0071e3]/15 transition-all resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="text-[11.5px] text-[#6e6e73] dark:text-[#8e8e93] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff] shrink-0" />
                    <span>Your review will appear on the profile once approved.</span>
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    id="submit-review-btn"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-50 text-white text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.3)] transition-all active:scale-[0.98] shrink-0"
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Review</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </Reveal>
        )}

        {/* Approved Reviews Grid */}
        {approvedReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {approvedReviews.map((review, index) => (
              <Reveal key={review.id} variant="fade-up" delay={Math.min(index * 0.06, 0.24)}>
                <article className="h-full glass-card rounded-2xl sm:rounded-[1.75rem] p-5 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300 hover:border-[#0071e3]/30 dark:hover:border-[#2997ff]/30">
                  <div className="space-y-3.5">
                    {/* Stars & Quote Icon */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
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
                      <Quote className="w-5 h-5 text-[#0071e3]/35 dark:text-[#2997ff]/35 shrink-0" />
                    </div>

                    {/* Review Text */}
                    <p className="text-[13.75px] sm:text-[15px] text-[#27272a] dark:text-[#e5e5ea] tracking-[-0.008em] leading-[1.62]">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  {/* Reviewer Footer with Profile Photo or Initials */}
                  <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {review.avatarUrl ? (
                        <SafeImage
                          src={review.avatarUrl}
                          alt={review.name}
                          className="w-11 h-11 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.15] shrink-0"
                          fallbackInitials={getInitials(review.name)}
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-[#0071e3]/12 dark:bg-[#2997ff]/18 text-[#0071e3] dark:text-[#2997ff] border border-[#0071e3]/20 dark:border-[#2997ff]/25 flex items-center justify-center text-xs font-semibold shrink-0">
                          {getInitials(review.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-[13.5px] sm:text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.015em] truncate">
                          {review.name}
                        </div>
                        <div className="text-xs text-[#52525b] dark:text-[#98989d] truncate">
                          {review.role}
                          {review.company ? ` · ${review.company}` : ''}
                        </div>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono text-[#6e6e73] dark:text-[#8e8e93] shrink-0">
                      {new Date(review.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal variant="fade-up">
            <div className="glass-card rounded-2xl sm:rounded-[1.75rem] p-8 sm:p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl glass-inset mx-auto flex items-center justify-center text-[#0071e3] dark:text-[#2997ff]">
                <Star className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                Be the first to leave a review
              </h3>
              <p className="text-xs sm:text-sm text-[#52525b] dark:text-[#a1a1a6] max-w-md mx-auto">
                Have we collaborated on IT operations, networking, design, or community projects? Share your feedback above.
              </p>
            </div>
          </Reveal>
        )}
      </div>
      {/* Interactive Photo Cropper Modal */}
      <PhotoCropModal
        imageSrc={cropSource}
        outputSize={240}
        shape="circle"
        title="Crop Your Profile Photo"
        onCancel={() => setCropSource(null)}
        onConfirm={(croppedDataUrl) => {
          setAvatarUrl(croppedDataUrl);
          setCropSource(null);
        }}
      />
    </section>
  );
};
