'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap, isFinePointer } from '@/lib/motion';

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState<'default' | 'link' | 'label'>('default');

  useEffect(() => {
    if (!isFinePointer()) return;
    setEnabled(true);
    document.documentElement.classList.add('has-cursor');
    return () => document.documentElement.classList.remove('has-cursor');
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

    const move = (e: PointerEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const labelled = target?.closest<HTMLElement>('[data-cursor]');
      if (labelled) {
        setLabel(labelled.dataset.cursor ?? '');
        setMode('label');
        return;
      }
      if (target?.closest('a, button, [role="button"], input, textarea, summary')) {
        setMode('link');
        setLabel('');
        return;
      }
      setMode('default');
      setLabel('');
    };
    const down = () => gsap.to(ring, { scale: 0.8, duration: 0.2 });
    const up = () => gsap.to(ring, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
    const hide = () => gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
    const show = () => gsap.to([dot, ring], { opacity: 1, duration: 0.2 });

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.documentElement.addEventListener('mouseleave', hide);
    document.documentElement.addEventListener('mouseenter', show);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('mouseleave', hide);
      document.documentElement.removeEventListener('mouseenter', show);
    };
  }, [enabled]);

  if (!enabled) return null;

  const ringSize = mode === 'label' ? 96 : mode === 'link' ? 56 : 34;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[110] flex items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-500 ease-out-expo"
        style={{
          width: ringSize,
          height: ringSize,
          border: mode === 'label' ? '1px solid transparent' : '1px solid rgba(243,239,231,0.45)',
          backgroundColor: mode === 'label' ? 'var(--accent)' : mode === 'link' ? 'rgba(243,239,231,0.08)' : 'transparent',
          backdropFilter: mode === 'link' ? 'blur(2px)' : undefined,
        }}
      >
        <span
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-bg transition-opacity duration-300"
          style={{ opacity: mode === 'label' ? 1 : 0 }}
        >
          {label}
        </span>
      </div>
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[111] h-1.5 w-1.5 rounded-full bg-ink mix-blend-difference transition-opacity"
        style={{ opacity: mode === 'label' ? 0 : 1 }}
      />
    </>
  );
}
