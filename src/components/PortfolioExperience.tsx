'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { coreState, SECTION_ORDER, type SectionId } from '@/lib/scene-state';
import { usePortfolio } from '@/components/portfolio-provider';
import { StaticCoreFallback } from '@/components/core/StaticCoreFallback';
import { LoaderOverlay } from '@/components/LoaderOverlay';
import { NavigationChrome } from '@/components/NavigationChrome';
import { CustomCursor } from '@/components/CustomCursor';
import { CommandMenu } from '@/components/CommandMenu';
import { ProjectDrawer } from '@/components/ProjectDrawer';
import { ToastBanner } from '@/components/ToastBanner';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ExperienceSection } from '@/components/sections/ExperienceSection';
import { ContactSection } from '@/components/sections/ContactSection';

gsap.registerPlugin(ScrollTrigger);

// Lazy-load 3D WebGL core so hero text paints immediately
const CoreCanvas = dynamic(() => import('@/components/core/CoreCanvas'), {
  ssr: false,
  loading: () => (
    <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center opacity-70">
      <StaticCoreFallback />
    </div>
  ),
});

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function updateCoreChoreography(progress: number, isDesktop: boolean) {
  coreState.scrollProgress = progress;

  // Bell-curve disassembly per section, returning smoothly to assembled in Contact
  const shellOpen = smoothstep(0.08, 0.24, progress) * (1 - smoothstep(0.8, 0.96, progress));
  const orbitSpread = smoothstep(0.24, 0.42, progress) * (1 - smoothstep(0.8, 0.96, progress));
  const cartridgeSlide = smoothstep(0.45, 0.62, progress) * (1 - smoothstep(0.76, 0.92, progress));
  const stackSpread = smoothstep(0.64, 0.78, progress) * (1 - smoothstep(0.84, 0.97, progress));

  coreState.shellOpen = shellOpen;
  coreState.orbitSpread = orbitSpread;
  coreState.cartridgeSlide = cartridgeSlide;
  coreState.stackSpread = stackSpread;

  if (!isDesktop) {
    coreState.coreOffsetX = 0;
    coreState.coreOffsetY = 0.25 - progress * 0.1;
    coreState.coreScale = 0.68;
    return;
  }

  // Smooth lateral offsets on desktop so text & core compose like an editorial spread
  const aboutRight = smoothstep(0.08, 0.22, progress) * (1 - smoothstep(0.28, 0.42, progress));
  const skillsCenter = smoothstep(0.28, 0.42, progress) * (1 - smoothstep(0.46, 0.58, progress));
  const projRight = smoothstep(0.46, 0.6, progress) * (1 - smoothstep(0.68, 0.78, progress));
  const expLeft = smoothstep(0.68, 0.78, progress) * (1 - smoothstep(0.84, 0.95, progress));

  coreState.coreOffsetX = aboutRight * 1.95 + projRight * 2.05 - expLeft * 2.05;
  coreState.coreOffsetY = 0.22 - skillsCenter * 0.12 - expLeft * 0.08;
  coreState.coreScale = 1.0 - skillsCenter * 0.16 - expLeft * 0.18;
}

export function PortfolioExperience() {
  const {
    reducedMotion,
    setActiveSection,
    setScrollProgress,
    registerScrollHandler,
  } = usePortfolio();
  const [sceneReady, setSceneReady] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  useEffect(() => {
    const isDesktop = () => window.innerWidth >= 1024;
    updateCoreChoreography(0, isDesktop());

    // Sync Lenis smooth scroll with GSAP ScrollTrigger (skipped when reducedMotion is enabled)
    let lenis: Lenis | null = null;
    let tickFn: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickFn);
      gsap.ticker.lagSmoothing(0);
    }

    registerScrollHandler((id: SectionId) => {
      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: 1.0 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    });

    // Global ScrollTrigger driving 3D core disassembly + right-rail progress
    const globalTrigger = ScrollTrigger.create({
      trigger: '#main-content',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        updateCoreChoreography(self.progress, isDesktop());
        setScrollProgress(self.progress);
      },
    });

    // Per-section active state observer
    const sectionTriggers = SECTION_ORDER.map((id) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 48%',
        end: 'bottom 48%',
        onEnter: () => setActiveSection(id),
        onEnterBack: () => setActiveSection(id),
      })
    );

    const onResize = () => {
      updateCoreChoreography(coreState.scrollProgress, isDesktop());
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      globalTrigger.kill();
      sectionTriggers.forEach((st) => st.kill());
      if (tickFn) gsap.ticker.remove(tickFn);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, registerScrollHandler, setActiveSection, setScrollProgress]);

  return (
    <div className="relative min-h-screen bg-bg text-ink">
      {/* Subtle architectural textures */}
      <div
        className="blueprint-grid pointer-events-none fixed inset-0 z-0 opacity-70"
        aria-hidden="true"
      />
      <div
        className="core-ambient-glow pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
      <div
        className="grain-overlay pointer-events-none fixed inset-0 z-[2] opacity-[0.045]"
        aria-hidden="true"
      />

      {/* Persistent 3D Machine Core canvas */}
      <CoreCanvas onSceneReady={handleSceneReady} />

      {/* Loader overlay (max 2s, skipped on repeat visits) */}
      <LoaderOverlay sceneReady={sceneReady} />

      {/* Chrome: Header, Desktop progress rail, Mobile bottom dock */}
      <NavigationChrome />

      {/* Scrollable Sections */}
      <main id="main-content" className="relative z-10">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <ContactSection />
      </main>

      {/* Overlays & Interactive Extras */}
      <ProjectDrawer />
      <CommandMenu />
      <CustomCursor />
      <ToastBanner />
    </div>
  );
}
