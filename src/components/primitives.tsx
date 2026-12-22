'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { gsap, isFinePointer } from '@/lib/motion';
import { cn } from '@/lib/utils';

export function SectionLabel({ index, label, className }: { index: string; label: string; className?: string }) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-muted',
        className
      )}
    >
      <span className="text-accent">({index})</span>
      <span className="h-px w-10 bg-line-strong" />
      <span>{label}</span>
    </p>
  );
}

/** Pulls its child toward the pointer on hover (fine pointers only). */
export function Magnetic({
  children,
  strength = 0.35,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer()) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [strength]);

  return (
    <div ref={ref} className={cn('inline-block will-change-transform', className)}>
      {children}
    </div>
  );
}

export function LocalTime({ timeZone, className }: { timeZone: string; className?: string }) {
  const [time, setTime] = useState('--:--');

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone,
    });
    const update = () => setTime(fmt.format(new Date()).toUpperCase());
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return (
    <time suppressHydrationWarning className={className}>
      {time}
    </time>
  );
}

export function ArrowIcon({ className, direction = 'up-right' }: { className?: string; direction?: 'up-right' | 'down' | 'right' | 'up' }) {
  const rotate = { 'up-right': 0, right: 45, down: 135, up: -45 }[direction];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/** Parses *accent* markers into serif-italic spans. */
export function Accented({ text, accentClassName }: { text: string; accentClassName?: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <em key={i} className={cn('font-serif font-normal italic tracking-normal', accentClassName ?? 'text-accent')}>
            {part.slice(1, -1)}
          </em>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
