'use client';

import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/motion';

const ROW_A = ['React', 'Next.js', 'Node.js', 'MongoDB', 'TypeScript', 'PostgreSQL', 'AWS', 'Gemini AI', 'Express', 'Tailwind'];
const ROW_B = ['Design', 'Build', 'Ship', 'Scale', 'Repeat'];

function Row({ items, star }: { items: string[]; star: string }) {
  const seq = [...items, ...items];
  return (
    <>
      {[0, 1].map((dup) => (
        <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
          {seq.map((w, i) => (
            <span key={`${dup}-${i}`} className="flex items-center">
              <span className="px-5 md:px-8">{w}</span>
              <span className="text-[0.55em]">{star}</span>
            </span>
          ))}
        </div>
      ))}
    </>
  );
}

export function Tapes() {
  const rootRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLDivElement>(null);
  const bRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const ta = gsap.to(aRef.current, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
      const tb = gsap.fromTo(bRef.current, { xPercent: -50 }, { xPercent: 0, duration: 30, ease: 'none', repeat: -1 });
      let dir = 1;
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity();
          dir = self.direction;
          const boost = 1 + Math.min(Math.abs(v) / 260, 6);
          gsap.to([ta, tb], { timeScale: boost * dir, duration: 0.2, overwrite: true });
          gsap.to([ta, tb], { timeScale: dir, duration: 1.2, delay: 0.2, ease: 'power2.out' });
        },
      });
      gsap.fromTo(
        '[data-tape]',
        { scaleX: 0.6, opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          ease: 'expo.out',
          duration: 1.4,
          stagger: 0.15,
          scrollTrigger: { trigger: rootRef.current, start: 'top 85%' },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="relative z-10 flex h-[46vw] max-h-[360px] min-h-[200px] items-center overflow-hidden">
      <div
        data-tape
        className="absolute left-[-10%] right-[-10%] -rotate-[5deg] border-y border-bg/20 bg-accent py-3 text-bg shadow-glow md:py-4"
      >
        <div ref={aRef} className="flex w-max font-display text-[clamp(1.6rem,4.5vw,3.6rem)] font-black uppercase leading-none tracking-[-0.03em]">
          <Row items={ROW_A} star="✦" />
        </div>
      </div>
      <div
        data-tape
        className="absolute left-[-10%] right-[-10%] rotate-[4deg] border-y border-ink/10 bg-secondary py-3 text-ink md:py-4"
      >
        <div
          ref={bRef}
          className="flex w-max font-serif text-[clamp(1.6rem,4.5vw,3.6rem)] italic leading-none tracking-[-0.01em]"
        >
          <Row items={ROW_B} star="●" />
        </div>
      </div>
    </div>
  );
}
