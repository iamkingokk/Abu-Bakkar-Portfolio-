import React, { useEffect, useRef } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export const NetworkBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isDarkMode } = usePortfolio();
  const isDarkRef = useRef(isDarkMode);

  useEffect(() => {
    isDarkRef.current = isDarkMode;
  }, [isDarkMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999, active: false };
    let nodes: NodeParticle[] = [];

    const initNodes = () => {
      const area = width * height;
      const targetCount = Math.min(82, Math.max(34, Math.floor(area / 20000)));
      nodes = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        radius: Math.random() * 1.3 + 1.1,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    const maxLinkDistance = 148;
    const maxMouseDistance = 175;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const dark = isDarkRef.current;

      const dotColor = dark ? 'rgba(245, 245, 247, 0.36)' : 'rgba(15, 23, 42, 0.34)';
      const accentDotColor = dark ? 'rgba(41, 151, 255, 0.72)' : 'rgba(0, 113, 227, 0.68)';
      const lineRGB = dark ? '245, 245, 247' : '15, 23, 42';
      const mouseLineRGB = dark ? '41, 151, 255' : '0, 113, 227';

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        if (!prefersReducedMotion) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Subtle pointer interaction
          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < maxMouseDistance && dist > 1) {
              const pull = ((maxMouseDistance - dist) / maxMouseDistance) * 0.012;
              n.vx += (dx / dist) * pull;
              n.vy += (dy / dist) * pull;
            }
          }

          // Gentle velocity damping to preserve calm Apple-like elegance
          const speed = Math.hypot(n.vx, n.vy);
          if (speed > 0.65) {
            n.vx *= 0.96;
            n.vy *= 0.96;
          }
        }

        // Connect neighboring nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxLinkDistance) {
            const alpha = (1 - dist / maxLinkDistance) * (dark ? 0.17 : 0.17);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }

        // Connect near pointer
        let nearMouse = false;
        if (mouse.active) {
          const mdx = n.x - mouse.x;
          const mdy = n.y - mouse.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < maxMouseDistance) {
            nearMouse = true;
            const alpha = (1 - mDist / maxMouseDistance) * (dark ? 0.34 : 0.26);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${mouseLineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Draw dot
        ctx.beginPath();
        ctx.arc(n.x, n.y, nearMouse ? n.radius + 0.6 : n.radius, 0, Math.PI * 2);
        ctx.fillStyle = nearMouse ? accentDotColor : dotColor;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
};
