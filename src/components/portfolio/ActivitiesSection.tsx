import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ActivityItem } from '../../types';
import {
  Send,
  ExternalLink,
  Images,
  CheckCircle2,
  Expand,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from 'lucide-react';
import { SafeImage } from '../common/SafeImage';
import { Reveal } from '../common/Reveal';
import { ProjectGalleryModal } from './ProjectGalleryModal';
import { RequestDemoModal } from './RequestDemoModal';

interface ProjectCardProps {
  act: ActivityItem;
  equalHeight?: boolean;
  onOpenGallery: (act: ActivityItem, startIndex?: number) => void;
  onRequestDemo: (act: ActivityItem) => void;
}

const FlagshipGalleryCard: React.FC<ProjectCardProps> = ({
  act,
  equalHeight = false,
  onOpenGallery,
  onRequestDemo,
}) => {
  const gallery = act.gallery || [];
  const [previewIdx, setPreviewIdx] = useState(0);
  const activeUrl = gallery[previewIdx]?.url || act.image || '';
  const activeTitle = gallery[previewIdx]?.title || act.title;
  const hasRealLiveDemo = Boolean(
    act.demoUrl && /^https?:\/\//i.test(act.demoUrl.trim()) && !/\.example\.com/i.test(act.demoUrl)
  );

  const thumbGridClass =
    gallery.length <= 3
      ? 'grid-cols-3'
      : gallery.length <= 5
        ? 'grid-cols-5'
        : gallery.length === 6
          ? 'grid-cols-6'
          : gallery.length === 7
            ? 'grid-cols-4 sm:grid-cols-7'
            : 'grid-cols-4 sm:grid-cols-8';

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (gallery.length <= 1) return;
    setPreviewIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (gallery.length <= 1) return;
    setPreviewIdx((prev) => (prev + 1) % gallery.length);
  };

  return (
    <article
      className={`${
        equalHeight ? 'h-full' : ''
      } glass-card hover:bg-white/75 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.6rem] overflow-hidden transition-all duration-300 flex flex-col`}
    >
      {/* Visual Showcase Stage + Inline Filmstrip */}
      <div className="flex flex-col bg-[#e2e9f4]/70 dark:bg-[#141418]/85 border-b border-black/[0.07] dark:border-white/[0.09]">
        <div className="relative aspect-[16/10] w-full overflow-hidden group bg-[#dce6f7] dark:bg-[#0e1118]">
          <button
            type="button"
            onClick={() => onOpenGallery(act, previewIdx)}
            aria-label={`Open ${act.title} screenshot gallery`}
            className="block w-full h-full text-left cursor-pointer"
          >
            <SafeImage
              key={activeUrl}
              src={activeUrl}
              alt={`${act.title} — ${activeTitle}`}
              className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.025] ${
                /(mobile-responsive|-mobile-)/i.test(activeUrl) ? 'object-contain py-2' : 'object-cover'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/18 to-transparent pointer-events-none" />

            {/* Bottom caption scrim */}
            <div className="absolute inset-x-0 bottom-0 px-3.5 pb-2.5 pt-8 flex items-end justify-between gap-2 pointer-events-none">
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-white/75 tabular-nums">
                  {String(previewIdx + 1).padStart(2, '0')} / {String(Math.max(gallery.length, 1)).padStart(2, '0')} · Click to expand
                </div>
                <div className="text-xs font-semibold text-white truncate mt-0.5">
                  {activeTitle}
                </div>
              </div>
            </div>
          </button>

          {/* Top-right expand button */}
          <button
            type="button"
            onClick={() => onOpenGallery(act, previewIdx)}
            aria-label={`Expand ${act.title} full gallery`}
            className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/62 hover:bg-[#0071e3] backdrop-blur-md text-white text-[10.5px] font-medium border border-white/15 transition-colors active:scale-95"
          >
            <Expand className="w-3 h-3 shrink-0" />
            <span>Gallery</span>
          </button>

          {/* Inline Prev / Next Quick Chevrons */}
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous project screenshot"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/52 hover:bg-black/78 text-white backdrop-blur-md border border-white/15 flex items-center justify-center opacity-85 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 transition-all active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next project screenshot"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/52 hover:bg-black/78 text-white backdrop-blur-md border border-white/15 flex items-center justify-center opacity-85 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 transition-all active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Compact Thumbnail Switcher Filmstrip */}
        {gallery.length > 1 && (
          <div
            className={`px-2.5 py-2 grid ${thumbGridClass} gap-1.5 border-t border-black/[0.06] dark:border-white/[0.08] bg-white/60 dark:bg-black/30`}
          >
            {gallery.map((shot, sIdx) => {
              const isSelected = sIdx === previewIdx;
              return (
                <button
                  key={`${shot.title}-${sIdx}`}
                  type="button"
                  onClick={() => setPreviewIdx(sIdx)}
                  onDoubleClick={() => onOpenGallery(act, sIdx)}
                  title={shot.title}
                  aria-label={`View screenshot ${sIdx + 1}: ${shot.title}`}
                  className={`relative aspect-[16/10] rounded-md overflow-hidden border transition-all active:scale-95 ${
                    isSelected
                      ? 'border-[#0071e3] dark:border-[#2997ff] ring-2 ring-[#0071e3]/25 dark:ring-[#2997ff]/30 opacity-100'
                      : 'border-black/[0.08] dark:border-white/[0.1] opacity-60 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={shot.url}
                    alt={shot.title}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Structured Project Details, Highlights, Stack & Actions */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {/* Unboxed Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="text-[#0071e3] dark:text-[#2997ff]">
              {act.categoryLabel || act.category}
            </span>
            {act.period && (
              <span className="font-mono font-normal text-[#6e6e73] dark:text-[#98989d] tabular-nums">
                {act.period}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-[1.06rem] sm:text-[1.14rem] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-[1.24] text-balance">
              {act.title}
            </h3>
            {act.subtitle && (
              <p className="text-[12px] font-medium text-[#0071e3] dark:text-[#2997ff] mt-0.5 tracking-[-0.01em] line-clamp-1">
                {act.subtitle}
              </p>
            )}
            <p className="text-[11.5px] font-medium tracking-[-0.008em] text-[#52525b] dark:text-[#a1a1a6] mt-1">
              {act.role}
              {act.organization && ` · ${act.organization}`}
            </p>
          </div>

          <p className="text-[12.75px] text-[#3a3a40] dark:text-[#c7c7cc] tracking-[-0.006em] leading-[1.55] line-clamp-3">
            {act.description}
          </p>

          {/* Concise Key Highlights Preview */}
          {act.highlights && act.highlights.length > 0 && (
            <div className="pt-0.5 space-y-1.5">
              <ul className="space-y-1.5">
                {act.highlights.slice(0, 3).map((hl, hIdx) => (
                  <li
                    key={hIdx}
                    className="flex items-start gap-2 text-[11.75px] text-[#3a3a40] dark:text-[#b4b4bb] leading-[1.45]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff] shrink-0 mt-[2px]" />
                    <span className="line-clamp-2">{hl}</span>
                  </li>
                ))}
              </ul>
              {act.highlights.length > 3 && (
                <button
                  type="button"
                  onClick={() => onOpenGallery(act, previewIdx)}
                  className="text-[11.5px] font-semibold text-[#0071e3] dark:text-[#2997ff] hover:underline inline-flex items-center gap-1 pt-0.5"
                >
                  <span>
                    +{act.highlights.length - 3} more highlights &amp; {gallery.length}-screen gallery
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Tech Stack & Action Row (No GitHub, Request Live Demo + Case Study/Screens) */}
        <div className="pt-3.5 border-t border-black/[0.07] dark:border-white/[0.09] space-y-3">
          {act.tags && act.tags.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[10.5px] font-mono text-[#52525b] dark:text-[#98989d]">
              {act.tags.map((tag, tIdx) => (
                <span key={`${tag}-${tIdx}`}>
                  {tag}
                  {tIdx < act.tags.length - 1 && (
                    <span className="text-black/25 dark:text-white/25 ml-1.5">/</span>
                  )}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {hasRealLiveDemo ? (
              <a
                href={act.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-[0_4px_14px_rgba(0,113,227,0.28)] transition-all active:scale-[0.98] whitespace-nowrap"
              >
                <span>Live Demo</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onRequestDemo(act)}
                className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-[0_4px_14px_rgba(0,113,227,0.28)] transition-all active:scale-[0.98] whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>Request Live Demo</span>
              </button>
            )}

            {act.showCaseStudyAction ? (
              <button
                type="button"
                onClick={() => onOpenGallery(act, previewIdx)}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full glass-inset border border-black/[0.08] dark:border-white/[0.12] text-[#3a3a40] dark:text-[#d2d2d7] hover:text-[#0071e3] dark:hover:text-[#2997ff] text-xs font-medium transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Case Study</span>
              </button>
            ) : gallery.length > 0 ? (
              <button
                type="button"
                onClick={() => onOpenGallery(act, previewIdx)}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full glass-inset border border-black/[0.08] dark:border-white/[0.12] text-[#3a3a40] dark:text-[#d2d2d7] hover:text-[#0071e3] dark:hover:text-[#2997ff] text-xs font-medium transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Images className="w-3.5 h-3.5 shrink-0" />
                <span>{gallery.length} Screens</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
};

const StandardProjectCard: React.FC<ProjectCardProps> = ({
  act,
  equalHeight = false,
  onOpenGallery,
  onRequestDemo,
}) => {
  return (
    <article
      className={`${
        equalHeight ? 'h-full' : ''
      } glass-card hover:bg-white/75 dark:hover:bg-white/[0.08] rounded-2xl sm:rounded-[1.6rem] overflow-hidden transition-all duration-300 flex flex-col group`}
    >
      {act.image && (
        <button
          type="button"
          onClick={() => onOpenGallery(act, 0)}
          aria-label={`Preview ${act.title}`}
          className="relative aspect-[16/10] w-full overflow-hidden bg-[#dde5f0] dark:bg-[#1d1d1f] cursor-pointer text-left"
        >
          <SafeImage
            src={act.image}
            alt={act.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none" />
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/58 hover:bg-[#0071e3] backdrop-blur-md text-white text-[10.5px] font-medium border border-white/15 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
            <Expand className="w-3 h-3 shrink-0" />
            <span>Preview</span>
          </span>
        </button>
      )}

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="text-[#0071e3] dark:text-[#2997ff]">
              {act.categoryLabel || act.category}
              {act.featured && ' · Featured'}
            </span>
            {act.period && (
              <span className="font-mono font-normal text-[#6e6e73] dark:text-[#98989d] tabular-nums">
                {act.period}
              </span>
            )}
          </div>

          <div>
            <h3 className="text-[1.04rem] sm:text-[1.12rem] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.025em] leading-[1.24] text-balance">
              {act.title}
            </h3>
            <p className="text-[11.5px] font-medium tracking-[-0.008em] text-[#52525b] dark:text-[#a1a1a6] mt-1">
              {act.role}
              {act.organization && ` · ${act.organization}`}
            </p>
          </div>

          <p className="text-[12.75px] sm:text-[13.25px] text-[#3a3a40] dark:text-[#b4b4bb] tracking-[-0.006em] leading-[1.56]">
            {act.description}
          </p>

          {act.metrics && (
            <p className="text-[11.5px] font-mono font-medium text-[#1d1d1f] dark:text-[#e5e5ea] pt-0.5">
              {act.metrics}
            </p>
          )}
        </div>

        <div className="pt-3.5 border-t border-black/[0.07] dark:border-white/[0.09] space-y-3">
          {act.tags && act.tags.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[10.5px] font-mono text-[#52525b] dark:text-[#98989d]">
              {act.tags.map((tag, tIdx) => (
                <span key={`${tag}-${tIdx}`}>
                  {tag}
                  {tIdx < act.tags.length - 1 && (
                    <span className="text-black/25 dark:text-white/25 ml-1.5">/</span>
                  )}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onRequestDemo(act)}
              className="flex-1 sm:flex-none min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-xs font-medium shadow-[0_4px_14px_rgba(0,113,227,0.28)] transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>Request Live Demo</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenGallery(act, 0)}
              className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full glass-inset border border-black/[0.08] dark:border-white/[0.12] text-[#3a3a40] dark:text-[#d2d2d7] hover:text-[#0071e3] dark:hover:text-[#2997ff] text-xs font-medium transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Expand className="w-3.5 h-3.5 shrink-0" />
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export const ActivitiesSection: React.FC = () => {
  const { data } = usePortfolio();
  const { activities } = data;
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [modalState, setModalState] = useState<{ project: ActivityItem; index: number } | null>(null);
  const [demoRequestProject, setDemoRequestProject] = useState<ActivityItem | null>(null);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const distinctCategories = Array.from(
    new Set((activities || []).map((a) => a.category).filter(Boolean))
  );
  const showCategoryFilters = distinctCategories.length > 1;
  const categories = ['All', ...distinctCategories];

  const effectiveFilter =
    selectedFilter === 'All' || distinctCategories.includes(selectedFilter as ActivityItem['category'])
      ? selectedFilter
      : 'All';

  const filteredActivities =
    effectiveFilter === 'All'
      ? activities || []
      : (activities || []).filter((a) => a.category === effectiveFilter);

  const flagshipItems = filteredActivities.filter((a) => a.gallery && a.gallery.length > 1);
  const standardItems = filteredActivities.filter((a) => !a.gallery || a.gallery.length <= 1);

  const flagshipDesktopGridClass =
    flagshipItems.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : flagshipItems.length === 2 || flagshipItems.length === 4
        ? 'grid-cols-2'
        : 'grid-cols-3';

  const standardDesktopGridClass =
    standardItems.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : standardItems.length === 3 || standardItems.length === 6
        ? 'grid-cols-3'
        : 'grid-cols-2';

  const syncCarouselState = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < maxScroll - 8);

    let closestIdx = 0;
    let smallestDist = Infinity;
    for (let i = 0; i < filteredActivities.length; i++) {
      const node = cardRefs.current[i];
      if (!node) continue;
      const dist = Math.abs(node.offsetLeft - el.scrollLeft);
      if (dist < smallestDist) {
        smallestDist = dist;
        closestIdx = i;
      }
    }
    setActiveCardIdx(closestIdx);
  }, [filteredActivities.length]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: 'smooth' });
    setActiveCardIdx(0);
    const frame = requestAnimationFrame(syncCarouselState);
    return () => cancelAnimationFrame(frame);
  }, [selectedFilter, filteredActivities.length, syncCarouselState]);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    syncCarouselState();

    const ro = new ResizeObserver(() => syncCarouselState());
    ro.observe(el);
    window.addEventListener('resize', syncCarouselState);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncCarouselState);
    };
  }, [syncCarouselState]);

  const scrollToCard = useCallback((idx: number) => {
    const el = carouselRef.current;
    const target = cardRefs.current[idx];
    if (!el || !target) return;
    el.scrollTo({ left: Math.max(0, target.offsetLeft - 16), behavior: 'smooth' });
  }, []);

  const handleStep = useCallback((direction: -1 | 1) => {
    const el = carouselRef.current;
    if (!el) return;
    const firstCard = cardRefs.current[0];
    const stepWidth = firstCard ? firstCard.offsetWidth + 16 : Math.max(280, el.clientWidth * 0.85);
    el.scrollBy({ left: direction * stepWidth, behavior: 'smooth' });
  }, []);

  const handleCarouselKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    }
  };

  const handleOpenGallery = (project: ActivityItem, startIndex = 0) => {
    setModalState({ project, index: startIndex });
  };

  const handleRequestDemo = (project: ActivityItem) => {
    setDemoRequestProject(project);
  };

  return (
    <section
      id="activities"
      className="snap-start scroll-mt-14 py-14 sm:py-20 lg:py-24 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#d8e2f1]/20 dark:bg-white/[0.015] transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Clean Non-Clipping Segmented Filter */}
        <Reveal
          variant="fade-up"
          className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10"
        >
          <div className="max-w-xl space-y-2 sm:space-y-2.5">
            <p className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#0071e3] dark:text-[#2997ff]">
              Featured Projects
            </p>
            <h2 className="text-[1.58rem] sm:text-4xl font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.035em] sm:tracking-[-0.03em] leading-[1.13] sm:leading-[1.14] text-balance">
              Projects, hackathons, and initiatives.
            </h2>
            <p className="text-[#52525b] dark:text-[#a1a1a6] text-[13.75px] sm:text-base tracking-[-0.008em] leading-[1.55] sm:leading-relaxed">
              Featured builds, technical leadership, and live product launches.
            </p>
          </div>

          {/* Show category filter only when multiple categories exist */}
          {showCategoryFilters && (
            <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar shrink-0">
              <div className="inline-flex items-center gap-1 p-1 rounded-2xl glass-card whitespace-nowrap">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 whitespace-nowrap ${
                      effectiveFilter === cat
                        ? 'bg-[#0071e3] text-white shadow-[0_2px_10px_rgba(0,113,227,0.3)]'
                        : 'text-[#52525b] dark:text-[#a1a1a6] hover:text-[#1d1d1f] dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Reveal>

        {filteredActivities.length > 0 ? (
          <>
            {/* MOBILE / TABLET (< lg): Horizontal Side-Scroll Carousel (Zero Empty Card Gaps) */}
            <div className="lg:hidden space-y-3.5">
              {filteredActivities.length > 1 && (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#52525b] dark:text-[#98989d]">
                    <span className="font-mono font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                      {String(activeCardIdx + 1).padStart(2, '0')} / {String(filteredActivities.length).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-black/25 dark:text-white/25">·</span>
                    <span>Swipe sideways</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStep(-1)}
                      disabled={!canScrollLeft}
                      aria-label="Scroll to previous project"
                      className="w-9 h-9 rounded-full glass-card flex items-center justify-center text-[#1d1d1f] dark:text-[#f5f5f7] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep(1)}
                      disabled={!canScrollRight}
                      aria-label="Scroll to next project"
                      className="w-9 h-9 rounded-full glass-card flex items-center justify-center text-[#1d1d1f] dark:text-[#f5f5f7] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div
                ref={carouselRef}
                onScroll={syncCarouselState}
                onKeyDown={handleCarouselKeyDown}
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label="Featured Projects Carousel"
                className="flex items-start gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar py-1 -mx-4 px-4 focus:outline-none"
              >
                {filteredActivities.map((act, index) => (
                  <div
                    key={act.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    className={`${
                      filteredActivities.length === 1 ? 'w-full' : 'w-[86vw] sm:w-[420px]'
                    } shrink-0 snap-start`}
                  >
                    {act.gallery && act.gallery.length > 1 ? (
                      <FlagshipGalleryCard
                        act={act}
                        equalHeight={false}
                        onOpenGallery={handleOpenGallery}
                        onRequestDemo={handleRequestDemo}
                      />
                    ) : (
                      <StandardProjectCard
                        act={act}
                        equalHeight={false}
                        onOpenGallery={handleOpenGallery}
                        onRequestDemo={handleRequestDemo}
                      />
                    )}
                  </div>
                ))}
              </div>

              {filteredActivities.length > 1 && (
                <div
                  className="flex items-center justify-center gap-0.5 pt-1"
                  role="tablist"
                  aria-label="Jump to project"
                >
                  {filteredActivities.map((act, idx) => {
                    const isActive = idx === activeCardIdx;
                    return (
                      <button
                        key={`dot-${act.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`View ${act.title}`}
                        title={act.title}
                        onClick={() => scrollToCard(idx)}
                        className="p-2 flex items-center justify-center group"
                      >
                        <span
                          className={`block h-2 rounded-full transition-all duration-300 ${
                            isActive
                              ? 'w-7 bg-[#0071e3] dark:bg-[#2997ff]'
                              : 'w-2 bg-black/20 dark:bg-white/25 group-hover:bg-black/40 dark:group-hover:bg-white/45'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* PC / DESKTOP (lg+): Clean Multi-Column Card Grid (No Horizontal Scroll, Balanced Row Heights) */}
            <div className="hidden lg:block space-y-10">
              {flagshipItems.length > 0 && (
                <div className="space-y-4">
                  {standardItems.length > 0 && (
                    <div className="flex items-baseline justify-between gap-4 pb-2 border-b border-black/[0.06] dark:border-white/[0.08]">
                      <h3 className="text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.01em]">
                        Featured Software &amp; Platforms
                      </h3>
                      <span className="text-[11px] font-mono text-[#6e6e73] dark:text-[#98989d] tabular-nums">
                        {flagshipItems.length} {flagshipItems.length === 1 ? 'Build' : 'Builds'}
                      </span>
                    </div>
                  )}

                  <div className={`grid ${flagshipDesktopGridClass} gap-6 items-stretch`}>
                    {flagshipItems.map((act) => (
                      <FlagshipGalleryCard
                        key={act.id}
                        act={act}
                        equalHeight={true}
                        onOpenGallery={handleOpenGallery}
                        onRequestDemo={handleRequestDemo}
                      />
                    ))}
                  </div>
                </div>
              )}

              {standardItems.length > 0 && (
                <div className={`grid ${standardDesktopGridClass} gap-6 items-stretch`}>
                  {standardItems.map((act) => (
                    <StandardProjectCard
                      key={act.id}
                      act={act}
                      equalHeight={true}
                      onOpenGallery={handleOpenGallery}
                      onRequestDemo={handleRequestDemo}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-[#6e6e73] dark:text-[#98989d] text-sm">
            No projects or activities found in this category.
          </div>
        )}
      </div>

      {/* Multi-Image Project Gallery & Case Study Modal */}
      <ProjectGalleryModal
        project={modalState?.project || null}
        initialIndex={modalState?.index || 0}
        onClose={() => setModalState(null)}
        onRequestDemo={handleRequestDemo}
      />

      {/* Interactive Request Live Demo Modal (Saves to Firestore Messages Inbox) */}
      <RequestDemoModal
        project={demoRequestProject}
        onClose={() => setDemoRequestProject(null)}
      />
    </section>
  );
};
