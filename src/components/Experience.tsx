'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Lenis from 'lenis';
import type { LiveStats } from '@/lib/stats';
import {
  enableTilt,
  field,
  getLenis,
  gsap,
  isCoarsePointer,
  prefersReducedMotion,
  ScrollTrigger,
  setLenis,
} from '@/lib/motion';
import { Preloader } from '@/components/Preloader';
import { Cursor } from '@/components/Cursor';
import { Nav } from '@/components/Nav';
import { CaseStudy, type ActiveProject } from '@/components/CaseStudy';
import { Hero } from '@/components/sections/Hero';
import { Tapes } from '@/components/sections/Tapes';
import { About } from '@/components/sections/About';
import { Stack } from '@/components/sections/Stack';
import { Work } from '@/components/sections/Work';
import { Archive } from '@/components/sections/Archive';
import { Journey } from '@/components/sections/Journey';
import { Contact } from '@/components/sections/Contact';
import { Interlude } from '@/components/sections/Interlude';

const ParticleField = dynamic(() => import('@/components/ParticleField'), { ssr: false });

type FieldStatus = 'pending' | 'ready' | 'failed' | 'off';

interface FieldStop {
  morph: number;
  offsetX: number;
  opacity: number;
}

function readStops(): { el: HTMLElement; stop: FieldStop }[] {
  const mobile = window.innerWidth < 1024;
  return Array.from(document.querySelectorAll<HTMLElement>('[data-field]'))
    // Skip stops hidden at this breakpoint (e.g. the phone-only interludes on desktop)
    .filter((el) => el.getClientRects().length > 0)
    .map((el) => ({
    el,
    stop: {
      morph: Number(el.dataset.field),
      offsetX: Number(el.dataset.fieldX ?? 0),
      opacity: Number((mobile ? el.dataset.fieldMo : el.dataset.fieldO) ?? 1),
    },
  }));
}

export function Experience({ stats }: { stats: LiveStats }) {
  const [fieldStatus, setFieldStatus] = useState<FieldStatus>('pending');
  const [entered, setEntered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [active, setActive] = useState<ActiveProject | null>(null);
  /** Mobile and desktop use different particle opacities per section */
  const [compact, setCompact] = useState<boolean | null>(null);

  // Smooth scroll + reduced-motion detection
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!window.location.hash) window.scrollTo(0, 0);

    const isReduced = prefersReducedMotion();
    setReduced(isReduced);
    if (isReduced) {
      // Entrance animations resolve instantly; scroll-scrubbed ones still follow the scrollbar.
      gsap.globalTimeline.timeScale(40);
      setFieldStatus('off');
      return () => {
        gsap.globalTimeline.timeScale(1);
      };
    }

    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    setLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis.stop();

    // Try the gyroscope silently (works on Android). iOS rejects without a tap,
    // in which case the hero shows an "Enable 3D tilt" button instead.
    if (isCoarsePointer()) enableTilt();

    console.log(
      '%c AFROZ SHEIKH %c Like what you see? Let’s talk → afrozsheikh1112@gmail.com',
      'background:#FF5B23;color:#07060B;font-weight:900;padding:4px 8px;border-radius:4px',
      'color:#8C6CFF;padding:4px'
    );

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Scroll-driven particle morph. The target formation is computed from the scroll position
  // every frame (never from stacked tweens), so fast jumps in either direction always land
  // on the right shape; the field then eases toward it.
  useEffect(() => {
    if (!entered || compact === null || fieldStatus === 'off' || fieldStatus === 'failed') return;
    const stops = readStops();
    if (!stops.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(field, { intro: 0 }, { intro: 1, duration: 2.6, ease: 'power3.out' });
    });
    // Measures where each transition happens: as the next stop's top travels 92% → 28% of the viewport
    const ranges = stops.map((s, i) =>
      i === 0 ? null : ScrollTrigger.create({ trigger: s.el, start: 'top 92%', end: 'top 28%' })
    );

    const target = { ...stops[0].stop };
    if (window.scrollY < 10) {
      field.morph = target.morph;
      field.offsetX = target.offsetX;
      field.opacity = target.opacity;
    }

    const follow = () => {
      const y = window.scrollY;
      let from = stops[0].stop;
      let to = from;
      let p = 0;
      for (let i = 1; i < stops.length; i++) {
        const range = ranges[i]!;
        const span = Math.max(1, range.end - range.start);
        const local = Math.min(1, Math.max(0, (y - range.start) / span));
        if (local <= 0) break;
        from = stops[i - 1].stop;
        to = stops[i].stop;
        p = local;
        if (local < 1) break;
      }
      target.morph = from.morph + (to.morph - from.morph) * p;
      target.offsetX = from.offsetX + (to.offsetX - from.offsetX) * p;
      target.opacity = from.opacity + (to.opacity - from.opacity) * p;

      field.morph += (target.morph - field.morph) * 0.075;
      field.offsetX += (target.offsetX - field.offsetX) * 0.075;
      field.opacity += (target.opacity - field.opacity) * 0.09;
    };
    gsap.ticker.add(follow);

    // Let pins/fonts settle before measuring
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      window.clearTimeout(id);
      gsap.ticker.remove(follow);
      ranges.forEach((r) => r?.kill());
      ctx.revert();
    };
  }, [entered, fieldStatus, compact]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const handleExit = useCallback(() => {
    setEntered(true);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // Lenis starts once the curtain lifts
    window.setTimeout(() => getLenis()?.start(), 300);
  }, []);

  const fieldVisible = fieldStatus === 'pending' || fieldStatus === 'ready';

  return (
    <>
      <Preloader ready={fieldStatus !== 'pending'} onExit={handleExit} skip={reduced} />
      {fieldVisible && (
        <ParticleField onReady={() => setFieldStatus('ready')} onFail={() => setFieldStatus('failed')} />
      )}
      <div aria-hidden className="vignette pointer-events-none fixed inset-0 z-[1]" />
      <div aria-hidden className="grain" />
      <Cursor />
      <Nav visible={entered} />

      <main id="main-content" className="relative z-10">
        <Hero revealed={entered} fallbackName={!fieldVisible} />
        <Tapes />
        {fieldVisible && <Interlude shape={1} index="01" title="About" line={`A small planet with ${stats.repos} repos in orbit.`} />}
        <About stats={stats} />
        {fieldVisible && <Interlude shape={2} index="02" title="Stack" line="Six layers, one request." />}
        <Stack />
        {fieldVisible && <Interlude shape={3} index="03" title="Work" line="A galaxy of shipped projects." />}
        <Work onOpen={(project, origin) => setActive({ project, origin })} />
        <Archive repoCount={stats.repos} />
        {fieldVisible && <Interlude shape={4} index="04" title="Journey" line="The DNA of a developer." />}
        <Journey />
        <Contact />
      </main>

      <CaseStudy active={active} onClose={() => setActive(null)} onNavigate={setActive} />
    </>
  );
}
