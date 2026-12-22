'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { content } from '@/data/content';
import { CoreInteractiveZone } from '@/components/CoreInteractiveZone';
import { usePortfolio } from '@/components/portfolio-provider';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { loaderDone, reducedMotion, coreTapCount, scrollToSection } = usePortfolio();

  useEffect(() => {
    if (!sectionRef.current || !loaderDone) return;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-char',
        { yPercent: 110, opacity: 0, rotateX: -35 },
        {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.78,
          ease: 'power3.out',
          stagger: 0.032,
          clearProps: 'transform',
        }
      );
      gsap.fromTo(
        '.hero-meta',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.08,
          delay: 0.25,
          clearProps: 'transform',
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [loaderDone, reducedMotion]);

  const firstChars = content.profile.firstName.split('');
  const lastChars = content.profile.lastName.split('');

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col justify-between px-4 pb-24 pt-24 sm:px-8 md:pb-12 lg:px-14"
    >
      {/* Top status line */}
      <div className="hero-meta mx-auto flex w-full max-w-[1520px] flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 rounded-full border border-ink/12 bg-surface/75 px-3.5 py-2 backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse-soft" />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/90">
            {content.profile.availability}
          </span>
        </div>

        <div className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-muted sm:block">
          {content.profile.roleDetail} // 6-Layer System
        </div>
      </div>

      {/* Center interactive hit target over the floating 3D core */}
      <div className="pointer-events-none relative mx-auto flex w-full max-w-[1520px] flex-1 flex-col items-center justify-center py-6">
        <div className="pointer-events-auto relative h-[220px] w-[220px] sm:h-[300px] sm:w-[300px] lg:h-[340px] lg:w-[340px]">
          <CoreInteractiveZone className="h-full w-full" />
        </div>

        {/* Display Name — renders immediately for fast first paint */}
        <div className="pointer-events-none relative z-10 -mt-12 text-center sm:-mt-20">
          <h1 className="font-display text-hero uppercase text-ink drop-shadow-[0_12px_40px_rgba(7,8,10,0.85)]">
            <span className="block overflow-hidden pb-1">
              {firstChars.map((ch, i) => (
                <span
                  key={`f-${i}`}
                  className="hero-char inline-block"
                  style={{ perspective: '600px' }}
                >
                  {ch}
                </span>
              ))}
            </span>
            <span className="block overflow-hidden text-ink/95">
              {lastChars.map((ch, i) => (
                <span
                  key={`l-${i}`}
                  className="hero-char inline-block"
                  style={{
                    color: i === lastChars.length - 1 ? '#C6FF3D' : undefined,
                  }}
                >
                  {ch}
                </span>
              ))}
            </span>
          </h1>
        </div>
      </div>

      {/* Bottom tagline & scroll cue */}
      <div className="hero-meta mx-auto flex w-full max-w-[1520px] flex-col items-start justify-between gap-6 border-t border-ink/10 pt-6 sm:flex-row sm:items-end">
        <div className="max-w-lg">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {content.profile.role}
          </p>
          <p className="mt-2 text-base leading-relaxed text-ink/90 sm:text-lg">
            {content.profile.tagline}
          </p>
        </div>

        <div className="flex w-full items-center justify-between gap-6 sm:w-auto sm:justify-end">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            {coreTapCount > 0
              ? `Core charge ${coreTapCount}/5`
              : 'Drag core to spin • Tap 5×'}
          </span>

          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="group flex min-h-[44px] items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink transition hover:text-accent"
          >
            <span>Scroll to disassemble</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 transition group-hover:border-accent/60">
              <ArrowDown className="h-4 w-4 animate-scroll-cue" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
