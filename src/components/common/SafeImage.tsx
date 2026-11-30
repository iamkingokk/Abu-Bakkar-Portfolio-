import React, { useState, useEffect } from 'react';
import { normalizeImageUrl, getGoogleDriveFallbacks, extractGoogleDriveFileId } from '../../utils/imageUtils';
import { User, Image as ImageIcon } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  fallbackSrc?: string;
  className?: string;
  fallbackInitials?: string;
  showIconFallback?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src = '',
  alt = 'Image',
  fallbackSrc,
  className = '',
  fallbackInitials,
  showIconFallback = true,
  ...props
}) => {
  const [currentSrc, setCurrentSrc] = useState<string>(() => normalizeImageUrl(src) || fallbackSrc || '');
  const [fallbackIndex, setFallbackIndex] = useState<number>(0);
  const [hasFailedAll, setHasFailedAll] = useState<boolean>(false);

  useEffect(() => {
    const normalized = normalizeImageUrl(src);
    setCurrentSrc(normalized || fallbackSrc || '');
    setFallbackIndex(0);
    setHasFailedAll(!normalized && !fallbackSrc);
  }, [src, fallbackSrc]);

  const handleError = () => {
    // If it's a Google Drive link, try alternative endpoints
    const driveFallbacks = getGoogleDriveFallbacks(src || '');
    if (driveFallbacks.length > 0 && fallbackIndex < driveFallbacks.length) {
      setCurrentSrc(driveFallbacks[fallbackIndex]);
      setFallbackIndex((prev) => prev + 1);
      return;
    }

    // Next try provided fallbackSrc
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }

    // If all fail
    setHasFailedAll(true);
  };

  if (hasFailedAll || !currentSrc) {
    if (fallbackInitials) {
      return (
        <div
          className={`flex items-center justify-center bg-gradient-to-tr from-cyan-600 to-blue-700 text-white font-mono font-bold text-base select-none ${className}`}
          title={alt}
        >
          {fallbackInitials}
        </div>
      );
    }

    if (showIconFallback) {
      return (
        <div
          className={`flex items-center justify-center bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-white/10 text-cyan-600 dark:text-cyan-400 ${className}`}
          title="Image placeholder"
        >
          <User className="w-1/2 h-1/2 opacity-70" />
        </div>
      );
    }
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      onError={handleError}
      referrerPolicy="no-referrer"
      loading="lazy"
      {...props}
    />
  );
};
