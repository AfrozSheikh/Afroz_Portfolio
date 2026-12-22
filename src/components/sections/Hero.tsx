'use client';

import { useEffect, useRef, useState } from 'react';
import { content } from '@/data/content';
import { gsap, scrollToTarget } from '@/lib/motion';
import { ArrowIcon, LocalTime, Magnetic } from '@/components/primitives';

const ROTATING = ['real-time apps', 'AI integrations', 'developer tools', 'scalable APIs', 'client products'];

export function Hero({ revealed, fallbackName }: { revealed: boolean; fallbackName: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const [word, setWord] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setWord((w) => (w + 1) % ROTATING.length), 2400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!revealed) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-line]',
        { yPercent: 115 },
        { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: 0.55 }
      );
      gsap.fromTo(
        '[data-hero-fade]',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.9 }
      );
      if (rootRef.current?.querySelector('[data-hero-fallback]')) gsap.fromTo(
        '[data-hero-fallback]',
        { opacity: 0, scale: 0.92, filter: 'blur(20px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out', delay: 0.3 }
      );
      // Parallax the copy away as you scroll into the next section
      gsap.to('[data-hero-copy]', {
        yPercent: -30,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom 20%', scrub: true },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [revealed]);

  return (
    <section
      id="top"
      ref={rootRef}
      data-field="0"
      data-field-x="0"
      data-field-o="1"
      data-field-mo="1"
      className="relative flex h-[100svh] min-h-[620px] flex-col justify-end px-[var(--gutter)] pb-8 md:pb-10"
    >
      <h1 className="sr-only">
        {content.profile.name} — {content.profile.role} ({content.profile.roleDetail})
      </h1>

      {fallbackName && (
        <div
          aria-hidden
          data-hero-fallback
          className="text-gradient pointer-events-none absolute inset-x-0 top-[20%] text-center font-display text-mega font-black md:top-[24%]"
          style={{ fontVariationSettings: "'wdth' 125" }}
        >
          AFROZ
        </div>
      )}

      {!fallbackName && (
        <div
          data-hero-fade
          className="pointer-events-none absolute left-1/2 top-[16%] hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.35em] text-muted opacity-0 md:block"
        >
          ✦ Move your cursor through the particles · click for a shockwave ✦
        </div>
      )}

      <div data-hero-copy className="relative grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className="overflow-hidden">
            <p data-hero-line className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
              ( {content.profile.role} — {content.profile.roleDetail} )
            </p>
          </div>
          <p className="mt-4 font-display text-[clamp(2.3rem,6.2vw,5.6rem)] font-bold leading-[0.95] tracking-[-0.045em]">
            <span className="mask-line">
              <span data-hero-line className="block">
                I build products
              </span>
            </span>
            <span className="mask-line">
              <span data-hero-line className="block">
                that feel <em className="font-serif font-normal italic tracking-[-0.01em] text-accent">alive.</em>
              </span>
            </span>
          </p>
          <div data-hero-fade className="mt-5 flex flex-wrap items-center gap-x-2 font-mono text-xs uppercase leading-5 tracking-[0.18em] text-muted opacity-0">
            <span>Currently into</span>
            <span className="relative inline-block h-5 min-w-[17ch] overflow-hidden text-ink" aria-live="polite">
              <span key={word} className="block animate-in fade-in slide-in-from-bottom-full duration-500">
                {ROTATING[word]}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 md:col-span-5 md:items-end md:text-right">
          <dl data-hero-fade className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-[11px] uppercase tracking-[0.18em] opacity-0 md:flex md:flex-col md:items-end md:gap-2">
            <div>
              <dt className="text-muted md:hidden">Based in</dt>
              <dd>{content.profile.shortLocation}</dd>
            </div>
            <div>
              <dt className="text-muted md:hidden">Local time</dt>
              <dd>
                <LocalTime timeZone={content.profile.timezone} /> IST
              </dd>
            </div>
            <div className="col-span-2">
              <dd className="flex items-center gap-2 text-cyan md:justify-end">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan" />
                {content.profile.availability}
              </dd>
            </div>
          </dl>
          <div data-hero-fade className="flex flex-wrap gap-3 opacity-0 md:justify-end">
            <Magnetic>
              <button
                type="button"
                onClick={() => scrollToTarget('#work')}
                className="group inline-flex h-12 items-center gap-3 rounded-full bg-ink pl-6 pr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-bg"
              >
                Explore work
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-bg transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                  <ArrowIcon direction="down" className="h-4 w-4" />
                </span>
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href={`mailto:${content.contact.email}`}
                className="inline-flex h-12 items-center rounded-full border border-line-strong px-6 font-mono text-[11px] uppercase tracking-[0.2em] backdrop-blur-sm transition-colors hover:border-ink hover:bg-ink/5"
              >
                Say hi
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* rotating scroll badge */}
      <div data-hero-fade className="pointer-events-none absolute left-1/2 top-[72%] hidden -translate-x-1/2 opacity-0 md:block">
        <div className="relative h-20 w-20 md:h-24 md:w-24">
          <svg viewBox="0 0 100 100" className="spin-slow h-full w-full text-muted">
            <defs>
              <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
            </defs>
            <text fontSize="7.4" fill="currentColor" className="font-mono">
              <textPath href="#badge-circle" textLength="236" lengthAdjust="spacing">
                SCROLL • TO • EXPLORE • SCROLL • TO • EXPLORE •
              </textPath>
            </text>
          </svg>
          <span className="absolute inset-0 grid place-items-center text-accent">
            <ArrowIcon direction="down" className="h-5 w-5 animate-bounce" />
          </span>
        </div>
      </div>

      {!fallbackName && (
        <p data-hero-fade className="pointer-events-none absolute inset-x-0 top-[40%] text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted opacity-0 md:hidden">
          ✦ Tap & drag the particles ✦
        </p>
      )}
    </section>
  );
}
