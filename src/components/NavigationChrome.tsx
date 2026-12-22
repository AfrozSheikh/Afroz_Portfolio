'use client';

import React from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Command,
  Cpu,
  FileText,
  Layers,
  Mail,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { content } from '@/data/content';
import { SECTION_META, SECTION_ORDER, type SectionId } from '@/lib/scene-state';
import { usePortfolio } from '@/components/portfolio-provider';

const MOBILE_DOCK_ITEMS: Array<{
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'hero', label: 'Core', icon: Layers },
  { id: 'about', label: 'About', icon: User },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'projects', label: 'Work', icon: Briefcase },
  { id: 'contact', label: 'Mail', icon: Mail },
];

export function NavigationChrome() {
  const {
    activeSection,
    scrollProgress,
    soundOn,
    toggleSound,
    setCommandOpen,
    scrollToSection,
    setCursorLabel,
  } = usePortfolio();

  return (
    <>
      {/* Minimal top header */}
      <header className="no-print fixed inset-x-0 top-0 z-40 border-b border-ink/[0.06] bg-bg/65 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            onMouseEnter={() => setCursorLabel('TOP')}
            onMouseLeave={() => setCursorLabel('')}
            className="group flex min-h-[44px] items-center gap-3 text-left"
          >
            <span className="relative flex h-6 w-6 items-center justify-center rounded border border-accent/60 bg-accent/10">
              <span className="h-2 w-2 rounded-full bg-accent transition-transform duration-200 group-hover:scale-125" />
            </span>
            <span className="flex flex-col">
              <span className="font-display text-lg leading-none tracking-wider text-ink">
                {content.profile.name}
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline">
                {SECTION_META[activeSection].index} / {SECTION_META[activeSection].layer}
              </span>
            </span>
          </button>

          <nav aria-label="Primary actions" className="flex items-center gap-1.5 sm:gap-3">
            <Link
              href="/quick-view"
              onMouseEnter={() => setCursorLabel('READ')}
              onMouseLeave={() => setCursorLabel('')}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/15 bg-surface/80 px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition duration-200 hover:border-accent/60 hover:text-accent sm:px-4"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Quick View</span>
            </Link>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              onMouseEnter={() => setCursorLabel('CMD')}
              onMouseLeave={() => setCursorLabel('')}
              aria-label="Open command menu (Ctrl+K)"
              className="hidden min-h-[44px] items-center gap-2 rounded-full border border-ink/15 bg-surface/80 px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition duration-200 hover:border-accent/60 hover:text-ink md:flex"
            >
              <Command className="h-3.5 w-3.5" />
              <span>Menu</span>
              <kbd className="rounded border border-ink/15 px-1.5 py-0.5 text-[10px] text-ink/80">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              onMouseEnter={() => setCursorLabel(soundOn ? 'MUTE' : 'SFX')}
              onMouseLeave={() => setCursorLabel('')}
              aria-label={soundOn ? 'Disable sound effects' : 'Enable sound effects'}
              aria-pressed={soundOn}
              className={`flex h-11 w-11 items-center justify-center rounded-full border transition duration-200 ${
                soundOn
                  ? 'border-accent/60 bg-accent/15 text-accent'
                  : 'border-ink/15 bg-surface/80 text-muted hover:border-ink/35 hover:text-ink'
              }`}
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Desktop right-side progress rail */}
      <aside
        aria-label="Section progress"
        className="no-print fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex xl:right-8"
      >
        <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          {String(Math.round(scrollProgress * 100)).padStart(2, '0')}%
        </div>

        <div className="relative flex flex-col items-end gap-3.5 pr-4">
          {/* Track line */}
          <div className="absolute right-[5px] top-1 h-[calc(100%-8px)] w-[1px] bg-ink/12">
            <div
              className="w-full origin-top bg-accent transition-[height] duration-150"
              style={{ height: `${Math.min(100, Math.max(4, scrollProgress * 100))}%` }}
            />
          </div>

          {SECTION_ORDER.map((id) => {
            const meta = SECTION_META[id];
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                onMouseEnter={() => setCursorLabel('JUMP')}
                onMouseLeave={() => setCursorLabel('')}
                className="group relative flex items-center gap-3 py-1 text-right"
                aria-current={isActive ? 'true' : undefined}
              >
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.18em] transition duration-200 ${
                    isActive
                      ? 'translate-x-0 text-accent opacity-100'
                      : 'translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                  }`}
                >
                  {meta.index} {meta.label}
                </span>
                <span
                  className={`absolute -right-[15px] h-2.5 w-2.5 rounded-full border transition duration-200 ${
                    isActive
                      ? 'scale-110 border-accent bg-accent shadow-glow'
                      : 'border-ink/30 bg-bg group-hover:border-accent/70'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </aside>

      {/* Mobile bottom thumb dock (min 44px touch targets) */}
      <nav
        aria-label="Mobile quick navigation"
        className="no-print fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md md:hidden"
      >
        <div className="grid grid-cols-5 items-center rounded-2xl border border-ink/15 bg-surface/90 px-1.5 py-1.5 shadow-panel backdrop-blur-xl">
          {MOBILE_DOCK_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive =
              activeSection === id || (id === 'projects' && activeSection === 'experience');
            return (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(id)}
                aria-current={isActive ? 'true' : undefined}
                className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition duration-150 ${
                  isActive ? 'bg-accent/12 text-accent' : 'text-muted active:bg-ink/5'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
                  {label}
                </span>
                {isActive && (
                  <span className="absolute top-1 h-1 w-4 rounded-full bg-accent" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
