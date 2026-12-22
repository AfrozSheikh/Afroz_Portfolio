'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '@/components/portfolio-provider';

export function CustomCursor() {
  const { cursorLabel, reducedMotion } = usePortfolio();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      const active = fine.matches && !reducedMotion;
      setEnabled(active);
      document.body.classList.toggle('custom-cursor-active', active);
    };
    update();
    fine.addEventListener('change', update);
    return () => {
      fine.removeEventListener('change', update);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };
    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    const loop = () => {
      ring.current.x += (target.current.x - ring.current.x) * 0.16;
      ring.current.y += (target.current.y - ring.current.y) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = Boolean(cursorLabel);

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[110] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* Outer precision ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 -ml-5 -mt-5 will-change-transform"
      >
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 ease-out-expo ${
            hasLabel
              ? 'scale-150 border-accent bg-accent/15'
              : pressed
                ? 'scale-75 border-accent bg-accent/10'
                : 'scale-100 border-ink/40 bg-transparent'
          }`}
        >
          {hasLabel && (
            <span className="font-mono text-[6px] font-semibold uppercase tracking-[0.12em] text-accent">
              {cursorLabel}
            </span>
          )}
        </div>
      </div>

      {/* Inner sharp crosshair dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-[3px] -mt-[3px] will-change-transform"
      >
        <div
          className={`h-1.5 w-1.5 rounded-full bg-accent transition-transform duration-150 ${
            hasLabel ? 'scale-0' : 'scale-100'
          }`}
        />
      </div>
    </div>
  );
}
