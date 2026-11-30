import { useEffect } from 'react';

const INTERACTIVE_CONTROL_SELECTOR = 'button:not(:disabled), a[href], [role="button"]';
const GLASS_SURFACE_SELECTOR = '.glass-card, a.glass-inset, button.glass-inset';
const IGNORED_INPUT_SELECTOR = 'input, textarea, select, option, [contenteditable="true"]';
const NON_TACTILE_CONTAINER_SELECTOR = '[role="dialog"], [data-no-press="true"]';

const SCROLL_CANCEL_THRESHOLD_PX = 8;
const MIN_PRESS_VISUAL_MS = 115;

function isStructuralGlassShell(el: HTMLElement): boolean {
  if (el.tagName === 'MAIN' || el.tagName === 'ASIDE' || el.tagName === 'NAV') return true;
  if (el.closest('footer') && el.classList.contains('glass-card')) return true;
  if (el.closest(NON_TACTILE_CONTAINER_SELECTOR)) return true;
  return false;
}

function triggerSubtleHaptic(): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(8);
  } catch {
    // Ignore unsupported or blocked vibration calls
  }
}

/**
 * Provides Apple-like tactile visual press feedback (scale-down + localized glass sheen
 * with a minimum 115ms visual hold for crisp quick taps on iOS/Android) and subtle
 * micro-haptic vibration on supported touch devices while cancelling immediately on scroll.
 */
export function useTactileFeedback(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let activeEl: HTMLElement | null = null;
    let pressStartTime = 0;
    let startX = 0;
    let startY = 0;
    let releaseTimer: number | null = null;

    const clearActiveImmediately = () => {
      if (releaseTimer !== null) {
        window.clearTimeout(releaseTimer);
        releaseTimer = null;
      }
      if (activeEl) {
        activeEl.classList.remove('is-pressed');
        activeEl = null;
      }
    };

    const scheduleRelease = () => {
      if (!activeEl) return;
      const target = activeEl;
      const elapsed = performance.now() - pressStartTime;
      const remaining = Math.max(0, MIN_PRESS_VISUAL_MS - elapsed);

      if (remaining === 0) {
        target.classList.remove('is-pressed');
        if (activeEl === target) activeEl = null;
        return;
      }

      if (releaseTimer !== null) {
        window.clearTimeout(releaseTimer);
      }
      releaseTimer = window.setTimeout(() => {
        target.classList.remove('is-pressed');
        if (activeEl === target) activeEl = null;
        releaseTimer = null;
      }, remaining);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reducedMotionQuery.matches) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const rawTarget = e.target as HTMLElement | null;
      if (!rawTarget) return;
      if (rawTarget.closest(IGNORED_INPUT_SELECTOR)) return;

      const control = rawTarget.closest<HTMLElement>(INTERACTIVE_CONTROL_SELECTOR);
      const glassSurface = rawTarget.closest<HTMLElement>(GLASS_SURFACE_SELECTOR);

      let chosen: HTMLElement | null = null;
      let isControl = false;

      if (control && !control.closest('[data-no-press="true"]')) {
        chosen = control;
        isControl = true;
      } else if (glassSurface && !isStructuralGlassShell(glassSurface)) {
        chosen = glassSurface;
      }

      if (!chosen) return;

      clearActiveImmediately();

      // Set localized touch sheen coordinates for glass surfaces
      if (chosen.classList.contains('glass-card') || chosen.classList.contains('glass-inset')) {
        const rect = chosen.getBoundingClientRect();
        const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
        const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100));
        chosen.style.setProperty('--tap-x', `${xPct.toFixed(1)}%`);
        chosen.style.setProperty('--tap-y', `${yPct.toFixed(1)}%`);
      }

      activeEl = chosen;
      pressStartTime = performance.now();
      startX = e.clientX;
      startY = e.clientY;
      chosen.classList.add('is-pressed');

      if (isControl && e.pointerType === 'touch') {
        triggerSubtleHaptic();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!activeEl) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > SCROLL_CANCEL_THRESHOLD_PX) {
        clearActiveImmediately();
      }
    };

    const handlePointerUp = () => {
      scheduleRelease();
    };

    const handlePointerCancel = () => {
      clearActiveImmediately();
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('pointercancel', handlePointerCancel, { passive: true });
    window.addEventListener('scroll', handlePointerCancel, { passive: true });

    return () => {
      clearActiveImmediately();
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('scroll', handlePointerCancel);
    };
  }, []);
}
