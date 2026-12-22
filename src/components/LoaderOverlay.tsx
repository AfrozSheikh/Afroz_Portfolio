'use client';

import React, { useEffect, useState } from 'react';
import { content } from '@/data/content';
import { coreState } from '@/lib/scene-state';
import { usePortfolio } from '@/components/portfolio-provider';

interface LoaderOverlayProps {
  sceneReady: boolean;
}

const LOADER_STORAGE_KEY = 'afroz_exploded_view_seen';

export function LoaderOverlay({ sceneReady }: LoaderOverlayProps) {
  const { reducedMotion, setLoaderDone } = usePortfolio();
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const alreadySeen =
      typeof window !== 'undefined' && sessionStorage.getItem(LOADER_STORAGE_KEY) === '1';

    if (alreadySeen || reducedMotion) {
      coreState.assembly = 1;
      setLoaderDone(true);
      return;
    }

    setVisible(true);
    coreState.assembly = 0;

    const start = performance.now();
    const maxDuration = 1900; // Strictly capped under 2s on fast networks
    let fontsLoaded = false;
    let rafId = 0;
    let finished = false;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fontsLoaded = true;
      });
    } else {
      fontsLoaded = true;
    }

    const tick = (now: number) => {
      if (finished) return;
      const elapsed = now - start;
      const timeRatio = Math.min(1, elapsed / maxDuration);

      // Combine real readiness signals (fonts + 3D core mounted) with smooth pacing
      const realScore =
        (fontsLoaded ? 0.3 : 0.08) + (sceneReady ? 0.45 : 0.12) + timeRatio * 0.25;
      const capped = Math.min(1, Math.max(timeRatio * 0.92, realScore));
      const eased = 1 - Math.pow(1 - capped, 3);

      coreState.assembly = eased;
      setPercent(Math.round(eased * 100));

      const readyToExit =
        (fontsLoaded && sceneReady && elapsed >= 1100) || elapsed >= maxDuration;

      if (readyToExit) {
        finished = true;
        coreState.assembly = 1;
        setPercent(100);
        sessionStorage.setItem(LOADER_STORAGE_KEY, '1');
        setFading(true);
        window.setTimeout(() => {
          setVisible(false);
          setLoaderDone(true);
        }, 420);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      finished = true;
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, sceneReady, setLoaderDone]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg/95 backdrop-blur-sm transition-opacity duration-500 ease-out-expo ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Assembling portfolio core"
    >
      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative flex flex-col items-center gap-6 px-6 text-center">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.26em] text-muted">
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse-soft" />
          <span>Assembling 6-layer core</span>
        </div>

        <div className="font-display text-7xl leading-none tracking-tight text-ink sm:text-8xl">
          {String(percent).padStart(3, '0')}
          <span className="text-accent">%</span>
        </div>

        <div className="h-[2px] w-56 overflow-hidden rounded-full bg-ink/10 sm:w-72">
          <div
            className="h-full bg-gradient-to-r from-accent via-accent to-secondary transition-[width] duration-75"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted/80">
          {content.profile.name} // {content.profile.role}
        </div>
      </div>
    </div>
  );
}
