'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/motion';

const BOOT_LINES = ['booting portfolio', 'compiling shaders', 'hydrating components', 'warming up 18k particles', 'ready'];

interface PreloaderProps {
  /** true once the particle field rendered a frame (or was skipped) */
  ready: boolean;
  onExit: () => void;
  skip: boolean;
}

export function Preloader({ ready, onExit, skip }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [line, setLine] = useState(0);
  const [counted, setCounted] = useState(false);
  const [gone, setGone] = useState(false);
  const exitStarted = useRef(false);
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;

  // Intro: letters rise + counter runs to 100
  useEffect(() => {
    if (skip) {
      setCounted(true);
      return;
    }
    const seen = (() => {
      try {
        return sessionStorage.getItem('afroz:seen') === '1';
      } catch {
        return false;
      }
    })();
    const duration = seen ? 0.7 : 1.9;
    const ctx = gsap.context(() => {
      gsap.from('[data-loader-char]', {
        yPercent: 110,
        duration: 0.9,
        ease: 'power4.out',
        stagger: 0.045,
        delay: 0.1,
      });
      const counter = { v: 0 };
      gsap.to(counter, {
        v: 100,
        duration,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0');
          setLine(Math.min(BOOT_LINES.length - 2, Math.floor((counter.v / 100) * (BOOT_LINES.length - 1))));
        },
        onComplete: () => setCounted(true),
      });
    }, rootRef);
    return () => ctx.revert();
  }, [skip]);

  // Exit once counter finished and the scene is ready (or after a safety timeout)
  useEffect(() => {
    if (!counted) return;
    const run = () => {
      if (exitStarted.current) return;
      exitStarted.current = true;
      setLine(BOOT_LINES.length - 1);
      try {
        sessionStorage.setItem('afroz:seen', '1');
      } catch {
        /* storage blocked — fine */
      }
      if (skip) {
        setGone(true);
        onExitRef.current();
        return;
      }
      const tl = gsap.timeline({
        onComplete: () => setGone(true),
      });
      tl.to('[data-loader-char]', { yPercent: -110, duration: 0.6, ease: 'power3.in', stagger: 0.03 }, 0.15)
        .to('[data-loader-meta]', { opacity: 0, duration: 0.3 }, 0.15)
        .add(() => onExitRef.current(), 0.55)
        .to(rootRef.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, 0.45);
    };
    if (ready) {
      run();
      return;
    }
    const safety = window.setTimeout(run, 4000);
    return () => window.clearTimeout(safety);
  }, [counted, ready, skip]);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-bg px-[var(--gutter)] py-6 text-ink"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div data-loader-meta className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
        <span>Afroz Sheikh ©2026</span>
        <span className="hidden sm:inline">Portfolio — v3</span>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex overflow-hidden font-display text-[clamp(3rem,13vw,10rem)] font-black leading-[0.9] tracking-[-0.04em]">
          {'AFROZ'.split('').map((c, i) => (
            <span key={i} data-loader-char className="inline-block">
              {c}
            </span>
          ))}
        </div>
        <p data-loader-meta className="mt-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          {BOOT_LINES[line]}
          <span className="animate-pulse">_</span>
        </p>
      </div>

      <div data-loader-meta className="flex items-end justify-between">
        <span
          ref={countRef}
          className="font-display text-[clamp(4rem,16vw,12rem)] font-black leading-[0.8] tracking-[-0.05em] text-outline"
          style={{ fontVariationSettings: "'wdth' 125" }}
        >
          000
        </span>
        <span className="pb-2 text-right font-mono text-[11px] uppercase leading-relaxed tracking-[0.25em] text-muted">
          Full-stack
          <br />
          developer
        </span>
      </div>
    </div>
  );
}
