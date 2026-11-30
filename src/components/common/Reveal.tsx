import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

interface RevealProps {
  children: React.ReactNode;
  variant?: 'fade-up' | 'scale-in';
  delay?: number;
  duration?: number;
  immediate?: boolean;
  threshold?: number;
  rootMargin?: string;
  className?: string;
}

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const Reveal: React.FC<RevealProps> = ({
  children,
  variant = 'fade-up',
  delay = 0,
  duration = 0.65,
  immediate = false,
  threshold = 0.08,
  rootMargin = '0px 0px -30px 0px',
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({
    threshold,
    rootMargin,
    once: true,
    disabled: immediate || Boolean(prefersReducedMotion),
  });

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialState =
    variant === 'scale-in'
      ? { opacity: 0, y: 26, scale: 0.96 }
      : { opacity: 0, y: 30 };

  const visibleState =
    variant === 'scale-in'
      ? { opacity: 1, y: 0, scale: 1 }
      : { opacity: 1, y: 0 };

  const shouldAnimateIn = immediate || isVisible;

  return (
    <motion.div
      ref={immediate ? undefined : ref}
      initial={initialState}
      animate={shouldAnimateIn ? visibleState : initialState}
      transition={{ duration, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
