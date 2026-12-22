'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Lenis from 'lenis';
import type { LiveStats } from '@/lib/stats';
import { field, getLenis, gsap, ScrollTrigger, prefersReducedMotion, setLenis } from '@/lib/motion';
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

const ParticleField = dynamic(() => import('@/components/ParticleField'), { ssr: false });

type FieldStatus = 'pending' | 'ready' | 'failed' | 'off';

interface FieldStop {
  morph: number;
  offsetX: number;
  opacity: number;
}

function readStops(): { el: HTMLElement; stop: FieldStop }[] {
  const mobile = window.innerWidth < 1024;
  return Array.from(document.querySelectorAll<HTMLElement>('[data-field]')).map((el) => ({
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

  // Scroll-driven particle morph: one scrubbed tween between every pair of sections
  useEffect(() => {
    if (!entered || compact === null || fieldStatus === 'off' || fieldStatus === 'failed') return;
    const ctx = gsap.context(() => {
      gsap.fromTo(field, { intro: 0 }, { intro: 1, duration: 2.6, ease: 'power3.out' });

      const build = () => {
        const stops = readStops();
        if (!stops.length) return;
        if (window.scrollY < 10) Object.assign(field, stops[0].stop);
        for (let i = 1; i < stops.length; i++) {
          gsap.fromTo(field, { ...stops[i - 1].stop }, {
            ...stops[i].stop,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: stops[i].el,
              start: 'top 92%',
              end: 'top 28%',
              scrub: 1.2,
            },
          });
        }
      };
      build();
    });
    // Let pins/fonts settle before measuring
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      window.clearTimeout(id);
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
        <About stats={stats} />
        <Stack />
        <Work onOpen={(project, origin) => setActive({ project, origin })} />
        <Archive repoCount={stats.repos} />
        <Journey />
        <Contact />
      </main>

      <CaseStudy active={active} onClose={() => setActive(null)} onNavigate={setActive} />
    </>
  );
}
