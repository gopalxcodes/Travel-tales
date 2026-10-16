/**
 * Performance-Conscious 3D Tilt Hook for TravelTales
 * Uses direct DOM transform updates via requestAnimationFrame
 * Completely bypassed on touch screens, reduced-motion preferences, or narrow mobile viewports
 */

import { useRef, useEffect } from 'react';

export function useTilt(maxTilt = 7, scale = 1.015) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Check if device supports fine hover and user has not requested reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (prefersReducedMotion || !canHover) return;

    let rafId = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHovering = false;

    const updateTransform = () => {
      // Gentle spring lerp
      currentX += (targetX - currentX) * 0.15;
      currentY += (targetY - currentY) * 0.15;

      if (isHovering || Math.abs(currentX) > 0.05 || Math.abs(currentY) > 0.05) {
        el.style.transform = `perspective(1000px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg) scale3d(${isHovering ? scale : 1}, ${isHovering ? scale : 1}, 1)`;
        rafId = requestAnimationFrame(updateTransform);
      } else {
        el.style.transform = '';
      }
    };

    const handleMouseMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const midX = rect.width / 2;
      const midY = rect.height / 2;

      // Calculate rotation angles
      targetY = ((x - midX) / midX) * maxTilt;
      targetX = -((y - midY) / midY) * maxTilt;

      if (!rafId) {
        rafId = requestAnimationFrame(updateTransform);
      }
    };

    const handleMouseEnter = () => {
      isHovering = true;
      el.style.transition = 'box-shadow 0.24s ease, border-color 0.24s ease';
      if (!rafId) {
        rafId = requestAnimationFrame(updateTransform);
      }
    };

    const handleMouseLeave = () => {
      isHovering = false;
      targetX = 0;
      targetY = 0;
      el.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.24s ease, border-color 0.24s ease';
    };

    el.addEventListener('mousemove', handleMouseMove, { passive: true });
    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseenter', handleMouseEnter);
      el.removeEventListener('mouseleave', handleMouseLeave);
      el.style.transform = '';
    };
  }, [maxTilt, scale]);

  return ref;
}
