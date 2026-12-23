'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';

/**
 * Phone-only "stage" between chapters: an empty, full-height block where the
 * particle field is shown at full strength while it morphs into the next shape.
 * On desktop the formations sit beside the content instead, so this is hidden.
 */
export function Interlude({ shape, index, title, line }: { shape: number; index: string; title: string; line: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-interlude-copy] > *',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: 'top 35%', toggleActions: 'play none none reverse' },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-field={shape}
      data-field-x="0"
      data-field-o="1"
      data-field-mo="1"
      className="relative flex h-[92svh] flex-col items-center justify-end px-[var(--gutter)] pb-[9svh] text-center lg:hidden"
    >
      <div data-interlude-copy className="flex flex-col items-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
          <span className="text-accent">({index})</span> — {title}
        </p>
        <p className="mt-3 max-w-[18ch] font-serif text-[1.7rem] italic leading-tight text-ink">{line}</p>
        <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.3em] text-muted/80">✦ tilt · touch · drag ✦</p>
      </div>
    </div>
  );
}
