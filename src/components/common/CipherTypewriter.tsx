import React, { useEffect, useState, useCallback, useRef } from 'react';

interface CipherTypewriterProps {
  prefix?: string;
  text: string;
  className?: string;
  highlightClassName?: string;
}

export const CipherTypewriter: React.FC<CipherTypewriterProps> = ({
  prefix = "Hi, I'm ",
  text,
  className = '',
  highlightClassName = '',
}) => {
  const fullText = `${prefix}${text}`;
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [isTyping, setIsTyping] = useState<boolean>(true);
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const runSequence = useCallback(() => {
    clearTimer();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setVisibleCount(fullText.length);
      setIsTyping(false);
      setHasCompleted(true);
      return;
    }

    setVisibleCount(0);
    setIsTyping(true);
    setHasCompleted(false);

    let index = 0;

    const typeNext = () => {
      index += 1;
      setVisibleCount(index);

      if (index >= fullText.length) {
        setIsTyping(false);
        setHasCompleted(true);
        timeoutRef.current = null;
        return;
      }

      const prevChar = fullText[index - 1];
      // Refined Apple-esque cadence: natural breath after comma & before the name
      let delay = 58;
      if (prevChar === ',') {
        delay = 270;
      } else if (index === prefix.length) {
        delay = 145;
      } else if (prevChar === ' ') {
        delay = 82;
      } else {
        // Subtle organic rhythm variation
        delay = 48 + ((index * 17) % 24);
      }

      timeoutRef.current = window.setTimeout(typeNext, delay);
    };

    // Brief calm breath on load before first keystroke
    timeoutRef.current = window.setTimeout(typeNext, 260);
  }, [clearTimer, fullText, prefix.length]);

  useEffect(() => {
    runSequence();
    return clearTimer;
  }, [runSequence, clearTimer]);

  const prefixText = fullText.slice(0, Math.min(visibleCount, prefix.length));
  const nameText = visibleCount > prefix.length ? fullText.slice(prefix.length, visibleCount) : '';

  return (
    <span
      className={`relative inline-grid cursor-pointer select-none ${className}`}
      onClick={() => {
        if (!isTyping) runSequence();
      }}
      title="Click to replay greeting"
    >
      {/* Screen-reader full greeting */}
      <span className="sr-only">{fullText}</span>

      {/* Invisible layout reservation prevents any vertical/horizontal jump on mobile while typing */}
      <span aria-hidden="true" className="col-start-1 row-start-1 invisible pointer-events-none">
        <span>{prefix}</span>
        <span>{text}</span>
        <span className="inline-block w-[3px] ml-1" />
      </span>

      {/* Live character-by-character Apple-esque typewriter */}
      <span aria-hidden="true" className="col-start-1 row-start-1">
        <span>{prefixText}</span>
        {nameText && <span className={highlightClassName}>{nameText}</span>}
        <span
          className={`inline-block w-[2.5px] sm:w-[3px] h-[0.86em] ml-1 align-[-0.09em] rounded-full bg-[#0071e3] dark:bg-[#2997ff] shadow-[0_0_12px_rgba(41,151,255,0.55)] transition-opacity duration-300 ${
            isTyping ? 'opacity-100' : hasCompleted ? 'animate-caret' : 'opacity-100'
          }`}
        />
      </span>
    </span>
  );
};
