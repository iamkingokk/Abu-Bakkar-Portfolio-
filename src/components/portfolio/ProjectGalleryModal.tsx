import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Send,
  ExternalLink,
  CheckCircle2,
  Images,
} from 'lucide-react';
import { ActivityItem, ProjectScreenshot } from '../../types';
import { SafeImage } from '../common/SafeImage';

interface ProjectGalleryModalProps {
  project: ActivityItem | null;
  initialIndex?: number;
  onClose: () => void;
  onRequestDemo: (project: ActivityItem) => void;
}

export const ProjectGalleryModal: React.FC<ProjectGalleryModalProps> = ({
  project,
  initialIndex = 0,
  onClose,
  onRequestDemo,
}) => {
  const slides: ProjectScreenshot[] = React.useMemo(() => {
    if (!project) return [];
    if (project.gallery && project.gallery.length > 0) {
      return project.gallery;
    }
    if (project.image) {
      return [{ title: project.title, url: project.image }];
    }
    return [];
  }, [project]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!project) return;
    const bounded = Math.max(0, Math.min(initialIndex, Math.max(0, slides.length - 1)));
    setActiveIndex(bounded);
  }, [project, initialIndex, slides.length]);

  const handlePrev = useCallback(() => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const handleNext = useCallback(() => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, handlePrev, handleNext]);

  if (!project) return null;

  const currentSlide = slides[activeIndex] || slides[0];
  const hasRealLiveDemo = Boolean(
    project.demoUrl &&
      /^https?:\/\//i.test(project.demoUrl.trim()) &&
      !/\.example\.com/i.test(project.demoUrl) &&
      project.gallery &&
      project.gallery.length > 1
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-black/78 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Preview`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[94dvh] sm:max-h-[92vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] overflow-hidden glass-card bg-white/94 dark:bg-[#121216]/96 border border-white/75 dark:border-white/[0.14] shadow-[0_24px_80px_rgba(0,0,0,0.58)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-black/[0.08] dark:border-white/[0.1] flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[#0071e3] dark:text-[#2997ff]">
              <span>{project.categoryLabel || project.category}</span>
              {project.featured && !(project.categoryLabel || '').toLowerCase().includes('featured') && (
                <>
                  <span aria-hidden="true" className="text-black/25 dark:text-white/25">·</span>
                  <span>Featured</span>
                </>
              )}
              {project.period && (
                <>
                  <span aria-hidden="true" className="text-black/25 dark:text-white/25">·</span>
                  <span className="font-mono font-normal text-[#52525b] dark:text-[#98989d] tabular-nums">
                    {project.period}
                  </span>
                </>
              )}
            </div>
            <h3 className="text-base sm:text-xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.028em] leading-snug">
              {project.title}
            </h3>
            {project.subtitle && (
              <p className="text-xs sm:text-[13px] font-medium text-[#52525b] dark:text-[#a1a1a6]">
                {project.subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="w-9 h-9 rounded-full bg-black/[0.06] dark:bg-white/[0.09] hover:bg-black/[0.12] dark:hover:bg-white/[0.16] text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Interactive Multi-Image Gallery Stage */}
          {slides.length > 0 && currentSlide && (
            <div className="space-y-3.5">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0e1117] border border-black/[0.08] dark:border-white/[0.12] shadow-lg group">
                <SafeImage
                  key={currentSlide.url}
                  src={currentSlide.url}
                  alt={`${project.title} — ${currentSlide.title}`}
                  className={`w-full h-full ${
                    /(mobile-responsive|-mobile-)/i.test(currentSlide.url)
                      ? 'object-contain bg-[#0e1117] py-2'
                      : 'object-cover'
                  }`}
                />

                {/* Top-right slide counter */}
                {slides.length > 1 && (
                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[11px] font-mono tabular-nums border border-white/15">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                  </div>
                )}

                {/* Prev / Next Navigation Buttons */}
                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous screenshot"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/58 hover:bg-black/78 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition-all active:scale-95"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next screenshot"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/58 hover:bg-black/78 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition-all active:scale-95"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Measured Bottom Caption Scrim */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 sm:px-5 pt-10 pb-3.5 sm:pb-4">
                  <p className="text-xs sm:text-sm font-semibold text-white tracking-[-0.01em]">
                    {currentSlide.title}
                  </p>
                  {currentSlide.caption && (
                    <p className="text-[11px] sm:text-xs text-white/80 leading-relaxed mt-0.5 line-clamp-2">
                      {currentSlide.caption}
                    </p>
                  )}
                </div>
              </div>

              {/* Thumbnail Strip */}
              {slides.length > 1 && (
                <div
                  className={`grid gap-2 ${
                    slides.length <= 3
                      ? 'grid-cols-3'
                      : slides.length <= 5
                        ? 'grid-cols-5'
                        : slides.length === 6
                          ? 'grid-cols-3 sm:grid-cols-6'
                          : slides.length === 7
                            ? 'grid-cols-4 sm:grid-cols-7'
                            : 'grid-cols-4 sm:grid-cols-8'
                  }`}
                >
                  {slides.map((slide, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={`${slide.title}-${idx}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`text-left rounded-xl overflow-hidden transition-all border ${
                          isActive
                            ? 'border-[#0071e3] dark:border-[#2997ff] ring-2 ring-[#0071e3]/25 dark:ring-[#2997ff]/30'
                            : 'border-black/[0.08] dark:border-white/[0.1] opacity-70 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-[16/10] w-full bg-[#14171f] overflow-hidden">
                          <SafeImage
                            src={slide.url}
                            alt={slide.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="hidden sm:block px-2 py-1.5 bg-white/70 dark:bg-white/[0.04]">
                          <p className="text-[10.5px] font-medium text-[#1d1d1f] dark:text-[#e5e5ea] truncate">
                            {idx + 1}. {slide.title}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Overview & Key Highlights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 border-t border-black/[0.07] dark:border-white/[0.09]">
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-[#52525b] dark:text-[#98989d]">
                  Project Overview
                </h4>
                <p className="text-[13.5px] sm:text-sm text-[#2c2c30] dark:text-[#d2d2d7] leading-relaxed">
                  {project.description}
                </p>
              </div>

              {(project.role || project.organization) && (
                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1">
                  <div className="text-[11px] font-medium text-[#6e6e73] dark:text-[#98989d]">
                    Role &amp; Organization
                  </div>
                  <div className="text-xs sm:text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {project.role}
                    {project.organization ? ` · ${project.organization}` : ''}
                  </div>
                </div>
              )}

              {project.tags && project.tags.length > 0 && (
                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                  <div className="text-[11px] font-medium text-[#6e6e73] dark:text-[#98989d]">
                    Tech Stack
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs font-mono text-[#3a3a40] dark:text-[#d2d2d7]">
                    {project.tags.map((tag, idx) => (
                      <span key={`${tag}-${idx}`}>
                        {tag}
                        {idx < project.tags.length - 1 && (
                          <span className="text-black/25 dark:text-white/25 ml-2">/</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {project.highlights && project.highlights.length > 0 && (
              <div className="lg:col-span-7 space-y-2.5 lg:border-l lg:border-black/[0.07] lg:dark:border-white/[0.09] lg:pl-6">
                <h4 className="text-xs font-semibold text-[#52525b] dark:text-[#98989d]">
                  Key Highlights ({project.highlights.length})
                </h4>
                <ul className="space-y-2.5">
                  {project.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[12.75px] sm:text-[13.25px] text-[#2c2c30] dark:text-[#c7c7cc] leading-[1.55]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 border-t border-black/[0.08] dark:border-white/[0.1] bg-white/80 dark:bg-[#121216]/92 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#52525b] dark:text-[#98989d]">
            <Images className="w-4 h-4 text-[#0071e3] dark:text-[#2997ff]" />
            <span>
              {slides.length > 1
                ? `${slides.length} interactive screenshots · Use arrow keys to browse`
                : 'High-resolution project preview'}
            </span>
          </div>

          <div className="w-full sm:w-auto flex items-center gap-2.5">
            {hasRealLiveDemo ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none min-h-[42px] px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.3)] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>Live Demo</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestDemo(project);
                }}
                className="flex-1 sm:flex-none min-h-[42px] px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs sm:text-sm font-medium shadow-[0_6px_18px_rgba(0,113,227,0.3)] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>Request Live Demo</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
