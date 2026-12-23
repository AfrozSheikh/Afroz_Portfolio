'use client';

import { useEffect, useRef, useState } from 'react';
import { content } from '@/data/content';
import { enableTilt, gsap, isTiltEnabled, scrollToTarget, TILT_EVENT, tiltNeedsPermission } from '@/lib/motion';
import { ArrowIcon, LocalTime, Magnetic } from '@/components/primitives';

const ROTATING = ['real-time apps', 'AI integrations', 'developer tools', 'scalable APIs', 'client products'];

export function Hero({ revealed, fallbackName }: { revealed: boolean; fallbackName: boolean }) {
  const rootRef = useRef<HTMLElement>(null);
  const [word, setWord] = useState(0);
  /** iOS hides the gyroscope behind a tap-to-allow prompt */
  const [askTilt, setAskTilt] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setWord((w) => (w + 1) % ROTATING.length), 2400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setAskTilt(tiltNeedsPermission() && !isTiltEnabled());
    const granted = () => setAskTilt(false);
    window.addEventListener(TILT_EVENT, granted);
    return () => window.removeEventListener(TILT_EVENT, granted);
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
      if (rootRef.current?.querySelector('[data-hero-fallback]')) {
        gsap.fromTo(
          '[data-hero-fallback]',
          { opacity: 0, scale: 0.92, filter: 'blur(20px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out', delay: 0.3 }
        );
      }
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

  const requestTilt = async () => {
    const ok = await enableTilt();
    if (ok) {
      setAskTilt(false);
      navigator.vibrate?.(10);
    }
  };

  return (
    <section
      id="top"
      ref={rootRef}
      data-field="0"
      data-field-x="0"
      data-field-o="1"
      data-field-mo="1"
      className="relative flex min-h-[100svh] flex-col px-[var(--gutter)] pb-6 pt-20 md:pb-10 md:pt-24"
    >
      <h1 className="sr-only">
        {content.profile.name} — {content.profile.role} ({content.profile.roleDetail})
      </h1>

      {/* The particle name is fitted into this empty slot, so it can never sit on top of the copy */}
      <div data-hero-slot className="relative flex min-h-[26svh] flex-1 items-center justify-center">
        {fallbackName && (
          <div
            aria-hidden
            data-hero-fallback
            className="text-gradient pointer-events-none text-center font-display text-[min(21vw,13rem)] font-black leading-none tracking-[-0.04em]"
            style={{ fontVariationSettings: "'wdth' 125" }}
          >
            AFROZ
          </div>
        )}

        {!fallbackName && (
          <>
            <p
              data-hero-fade
              className="pointer-events-none absolute inset-x-0 top-0 hidden text-center font-mono text-[10px] uppercase tracking-[0.35em] text-muted opacity-0 md:block"
            >
              ✦ Move your cursor through the particles · click for a shockwave ✦
            </p>
            <div data-hero-fade className="absolute inset-x-0 bottom-0 flex justify-center opacity-0 md:hidden">
              {askTilt ? (
                <button
                  type="button"
                  onClick={requestTilt}
                  className="flex items-center gap-2 rounded-full border border-line-strong bg-bg/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink backdrop-blur"
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                  Enable 3D tilt
                </button>
              ) : (
                <p className="pointer-events-none font-mono text-[10px] uppercase tracking-[0.28em] text-muted">
                  ✦ Tilt · touch · drag ✦
                </p>
              )}
            </div>
          </>
        )}

        {/* rotating scroll badge (desktop) */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 hidden -translate-x-1/2 translate-y-1/2 md:block">
          <div data-hero-fade className="relative h-24 w-24 opacity-0">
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
      </div>

      <div data-hero-copy className="relative mt-6 grid items-end gap-6 md:mt-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-7">
          <div className="overflow-hidden">
            <p data-hero-line className="font-mono text-[10px] uppercase tracking-[0.26em] text-muted md:text-[11px] md:tracking-[0.3em]">
              ( {content.profile.role}
              <span className="hidden sm:inline"> — {content.profile.roleDetail}</span> )
            </p>
          </div>
          <p className="mt-3 font-display text-[clamp(2.1rem,9.6vw,3rem)] font-bold leading-[0.95] tracking-[-0.045em] md:mt-4 md:text-[clamp(2.3rem,6.2vw,5.6rem)]">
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
          <div
            data-hero-fade
            className="mt-4 flex flex-wrap items-center gap-x-2 font-mono text-[10px] uppercase leading-5 tracking-[0.16em] text-muted opacity-0 md:mt-5 md:text-xs md:tracking-[0.18em]"
          >
            <span>Currently into</span>
            <span className="relative inline-block h-5 min-w-[17ch] overflow-hidden text-ink" aria-live="polite">
              <span key={word} className="block animate-in fade-in slide-in-from-bottom-full duration-500">
                {ROTATING[word]}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-5 md:col-span-5 md:items-end md:gap-6 md:text-right">
          <div
            data-hero-fade
            className="flex flex-col gap-2 font-mono text-[10px] uppercase tracking-[0.16em] opacity-0 md:items-end md:text-[11px] md:tracking-[0.18em]"
          >
            <p className="flex flex-wrap gap-x-3 gap-y-1 md:flex-col md:items-end md:gap-2">
              <span>{content.profile.shortLocation}</span>
              <span className="text-muted md:text-ink">
                <LocalTime timeZone={content.profile.timezone} /> IST
              </span>
            </p>
            <p className="flex items-start gap-2 text-cyan md:items-center">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-cyan md:mt-0" />
              {content.profile.availability}
            </p>
          </div>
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
    </section>
  );
}
