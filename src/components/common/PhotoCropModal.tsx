import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Check, Move } from 'lucide-react';

interface PhotoCropModalProps {
  imageSrc: string | null;
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => void;
  outputSize?: number;
  title?: string;
  shape?: 'circle' | 'rounded';
}

const VIEWPORT_SIZE = 272;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export const PhotoCropModal: React.FC<PhotoCropModalProps> = ({
  imageSrc,
  onCancel,
  onConfirm,
  outputSize = 240,
  title = 'Adjust & Crop Photo',
  shape = 'circle',
}) => {
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ pointerX: number; pointerY: number; startX: number; startY: number } | null>(null);

  const getBaseScale = useCallback((w: number, h: number) => {
    return Math.max(VIEWPORT_SIZE / w, VIEWPORT_SIZE / h);
  }, []);

  const clampOffset = useCallback(
    (x: number, y: number, nextZoom: number, nat: { w: number; h: number } | null) => {
      if (!nat) return { x: 0, y: 0 };
      const base = getBaseScale(nat.w, nat.h);
      const dispW = nat.w * base * nextZoom;
      const dispH = nat.h * base * nextZoom;
      const maxX = Math.max(0, (dispW - VIEWPORT_SIZE) / 2);
      const maxY = Math.max(0, (dispH - VIEWPORT_SIZE) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.min(maxY, Math.max(-maxY, y)),
      };
    },
    [getBaseScale]
  );

  // Load image natural dimensions & smartly frame portraits so the head isn't cut off
  useEffect(() => {
    if (!imageSrc) {
      setNaturalSize(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      const nat = { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height };
      setNaturalSize(nat);
      setZoom(1);

      const base = getBaseScale(nat.w, nat.h);
      const dispH = nat.h * base;
      const maxY = Math.max(0, (dispH - VIEWPORT_SIZE) / 2);
      // For portrait photos, nudge upward slightly toward the head/face by default
      const initialY = nat.h > nat.w ? Math.round(maxY * 0.55) : 0;
      setOffset({ x: 0, y: initialY });
    };
    img.onerror = () => {
      if (!cancelled) onCancel();
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc, getBaseScale, onCancel]);

  // Lock body scroll & Escape key while modal is open
  useEffect(() => {
    if (!imageSrc) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [imageSrc, onCancel]);

  if (!imageSrc) return null;

  const baseScale = naturalSize ? getBaseScale(naturalSize.w, naturalSize.h) : 1;
  const dispW = naturalSize ? naturalSize.w * baseScale * zoom : VIEWPORT_SIZE;
  const dispH = naturalSize ? naturalSize.h * baseScale * zoom : VIEWPORT_SIZE;

  const handleZoomChange = (nextZoomRaw: number) => {
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoomRaw));
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom, naturalSize));
  };

  const handleReset = () => {
    if (!naturalSize) return;
    setZoom(1);
    const base = getBaseScale(naturalSize.w, naturalSize.h);
    const maxY = Math.max(0, (naturalSize.h * base - VIEWPORT_SIZE) / 2);
    setOffset({ x: 0, y: naturalSize.h > naturalSize.w ? Math.round(maxY * 0.55) : 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.startX + dx,
        dragStartRef.current.startY + dy,
        zoom,
        naturalSize
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.12 : -0.12;
    handleZoomChange(zoom + step);
  };

  const handleConfirm = () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;

    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgLeft = VIEWPORT_SIZE / 2 + offset.x - dispW / 2;
    const imgTop = VIEWPORT_SIZE / 2 + offset.y - dispH / 2;
    const ratio = outputSize / VIEWPORT_SIZE;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outputSize, outputSize);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, imgLeft * ratio, imgTop * ratio, dispW * ratio, dispH * ratio);

    const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
    onConfirm(croppedDataUrl);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md glass-card bg-white/94 dark:bg-[#131318]/96 rounded-[28px] border border-white/80 dark:border-white/[0.14] shadow-[0_24px_80px_rgba(0,0,0,0.55)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-black/[0.08] dark:border-white/[0.1] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-[-0.02em]">
              {title}
            </h3>
            <p className="text-[11px] text-[#52525b] dark:text-[#98989d] mt-0.5">
              Drag to reposition face &amp; head, then zoom to fit.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel crop"
            className="w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.09] hover:bg-black/[0.12] dark:hover:bg-white/[0.16] text-[#1d1d1f] dark:text-[#f5f5f7] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Crop Stage */}
        <div className="p-5 sm:p-6 flex flex-col items-center gap-5">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
            className={`relative overflow-hidden select-none touch-none bg-[#0b0b10] ring-1 ring-black/15 dark:ring-white/15 shadow-inner ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${shape === 'circle' ? 'rounded-full' : 'rounded-3xl'}`}
          >
            {naturalSize && (
              <img
                src={imageSrc}
                alt="Crop preview"
                draggable={false}
                style={{
                  width: dispW,
                  height: dispH,
                  left: VIEWPORT_SIZE / 2 + offset.x - dispW / 2,
                  top: VIEWPORT_SIZE / 2 + offset.y - dispH / 2,
                }}
                className="absolute max-w-none pointer-events-none select-none"
              />
            )}

            {/* Subtle Alignment Grid Overlay */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 border-2 border-white/80 transition-opacity duration-200 ${
                shape === 'circle' ? 'rounded-full' : 'rounded-3xl'
              } ${isDragging ? 'opacity-100' : 'opacity-65'}`}
            >
              <div className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
              <div className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
              <div className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
              <div className="absolute inset-y-0 left-2/3 w-px bg-white/30" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#52525b] dark:text-[#98989d]">
            <Move className="w-3.5 h-3.5 text-[#0071e3] dark:text-[#2997ff]" />
            <span>Drag image to adjust position</span>
          </div>

          {/* Zoom Slider Controls */}
          <div className="w-full glass-inset rounded-2xl px-3.5 py-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleZoomChange(zoom - 0.15)}
              disabled={zoom <= MIN_ZOOM}
              className="p-1.5 rounded-full text-[#3a3a40] dark:text-[#d2d2d7] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] disabled:opacity-35 transition-colors"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.02}
              value={zoom}
              onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
              aria-label="Zoom level"
              className="flex-1 accent-[#0071e3] cursor-pointer h-1.5 rounded-full"
            />

            <button
              type="button"
              onClick={() => handleZoomChange(zoom + 0.15)}
              disabled={zoom >= MAX_ZOOM}
              className="p-1.5 rounded-full text-[#3a3a40] dark:text-[#d2d2d7] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] disabled:opacity-35 transition-colors"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleReset}
              title="Reset position & zoom"
              aria-label="Reset position and zoom"
              className="p-1.5 rounded-full text-[#52525b] dark:text-[#98989d] hover:text-[#1d1d1f] dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-black/[0.08] dark:border-white/[0.1] flex items-center justify-end gap-2.5 bg-white/60 dark:bg-black/20">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full glass-inset text-xs font-medium text-[#3a3a40] dark:text-[#d2d2d7] hover:text-[#1d1d1f] dark:hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!naturalSize}
            id="confirm-photo-crop-btn"
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-50 text-white text-xs font-semibold shadow-[0_4px_14px_rgba(0,113,227,0.32)] transition-all active:scale-95"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Crop</span>
          </button>
        </div>
      </div>
    </div>
  );
};
