'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Github,
  Layers,
  X,
} from 'lucide-react';
import { content } from '@/data/content';
import { usePortfolio } from '@/components/portfolio-provider';

export function ProjectDrawer() {
  const { activeProjectIndex, closeProject, nextProject, prevProject, setCursorLabel } =
    usePortfolio();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [animKey, setAnimKey] = useState(0);

  const project =
    activeProjectIndex !== null ? content.projects[activeProjectIndex] : null;

  useEffect(() => {
    if (activeProjectIndex !== null) {
      setAnimKey((k) => k + 1);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => closeBtnRef.current?.focus(), 60);
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [activeProjectIndex]);

  if (!project || activeProjectIndex === null) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Trigger project switch only on deliberate horizontal swipe
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) nextProject();
      else prevProject();
    }
  };

  const hasLinks = Boolean(project.githubUrl || project.liveUrl);

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-bg/95 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top control bar */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink/10 px-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-3">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: project.accent }}
          />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            {project.indexCode} // {activeProjectIndex + 1} of {content.projects.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevProject}
            onMouseEnter={() => setCursorLabel('PREV')}
            onMouseLeave={() => setCursorLabel('')}
            aria-label="Previous project"
            className="flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border border-ink/15 bg-surface px-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-ink/40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={nextProject}
            onMouseEnter={() => setCursorLabel('NEXT')}
            onMouseLeave={() => setCursorLabel('')}
            aria-label="Next project"
            className="flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border border-ink/15 bg-surface px-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-ink/40"
          >
            <span className="hidden sm:inline">Next</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeProject}
            onMouseEnter={() => setCursorLabel('CLOSE')}
            onMouseLeave={() => setCursorLabel('')}
            aria-label="Close case study"
            className="ml-1 flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 bg-surface text-ink transition hover:border-accent hover:text-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Accent hairline */}
      <div
        className="h-[2px] w-full shrink-0"
        style={{
          background: `linear-gradient(90deg, ${project.accent} 0%, rgba(242,240,233,0.08) 70%)`,
        }}
      />

      {/* Scrollable Case Study Content */}
      <div
        key={animKey}
        className="flex-1 overflow-y-auto px-4 py-10 sm:px-8 sm:py-14 lg:px-16"
        data-lenis-prevent="true"
      >
        <div className="mx-auto max-w-5xl">
          {/* Header block */}
          <div className="mb-10 sm:mb-14">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span
                className="rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em]"
                style={{
                  borderColor: `${project.accent}66`,
                  color: project.accent,
                  backgroundColor: `${project.accent}12`,
                }}
              >
                {project.role}
              </span>
              {project.featured && (
                <span className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  Featured Module
                </span>
              )}
            </div>

            <h2
              id="case-study-title"
              className="font-display text-5xl uppercase leading-[0.94] tracking-tight text-ink sm:text-7xl lg:text-8xl"
            >
              {project.name}
            </h2>

            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted sm:text-xl">
              {project.shortDescription}
            </p>

            {hasLinks && (
              <div className="mt-8 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] items-center gap-2 rounded-full px-6 font-mono text-xs font-medium uppercase tracking-[0.16em] text-bg transition hover:opacity-90"
                    style={{ backgroundColor: project.accent }}
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] items-center gap-2 rounded-full border border-ink/20 bg-surface px-6 font-mono text-xs uppercase tracking-[0.16em] text-ink transition hover:border-ink/50"
                  >
                    <Github className="h-4 w-4" />
                    <span>View Source</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Non-fake architectural schematic panel showing module tech stack */}
          <div className="mb-12 overflow-hidden rounded-2xl border border-ink/10 bg-surface p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              <span className="flex items-center gap-2">
                <Layers className="h-3.5 w-3.5" style={{ color: project.accent }} />
                System Stack Blueprint
              </span>
              <span>{project.techStack.length} Nodes</span>
            </div>

            <div className="relative flex flex-wrap items-center gap-3 py-2">
              {project.techStack.map((tech, idx) => (
                <div
                  key={tech}
                  className="flex items-center gap-2.5 rounded-xl border border-ink/12 bg-bg/70 px-4 py-3"
                >
                  <span
                    className="font-mono text-[10px] tracking-[0.14em]"
                    style={{ color: project.accent }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-medium text-ink">{tech}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Real screenshots gallery — hidden cleanly when screenshots array is empty */}
          {project.screenshots.length > 0 && (
            <div className="mb-12 grid gap-4 sm:grid-cols-2">
              {project.screenshots.map((shot) => (
                <figure
                  key={shot.src}
                  className="overflow-hidden rounded-2xl border border-ink/10 bg-surface"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    className="aspect-video w-full object-cover"
                    loading="lazy"
                  />
                  {shot.caption && (
                    <figcaption className="border-t border-ink/10 px-4 py-2.5 font-mono text-[11px] text-muted">
                      {shot.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}

          {/* Narrative blocks (blank sections automatically hidden) */}
          <div className="grid gap-10 border-t border-ink/10 pt-10 md:grid-cols-12">
            {project.problem && (
              <div className="md:col-span-6">
                <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Problem
                </h3>
                <p className="text-base leading-relaxed text-ink/90">{project.problem}</p>
              </div>
            )}

            <div className={project.problem ? 'md:col-span-6' : 'md:col-span-7'}>
              <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Solution & Architecture
              </h3>
              <p className="text-base leading-relaxed text-ink/90">{project.solution}</p>
            </div>

            <div className={project.problem ? 'md:col-span-12' : 'md:col-span-5'}>
              <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Key Deliverables
              </h3>
              <ul className="space-y-3">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base text-ink/90">
                    <span
                      className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: `${project.accent}1F`,
                        color: project.accent,
                      }}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {project.result && (
              <div className="md:col-span-12">
                <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Result
                </h3>
                <p className="text-base leading-relaxed text-ink/90">{project.result}</p>
              </div>
            )}
          </div>

          {/* Mobile & keyboard footer hint */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            <span>Swipe or use Arrow Keys to browse modules</span>
            <button
              type="button"
              onClick={nextProject}
              className="flex min-h-[44px] items-center gap-2 text-ink transition hover:text-accent"
            >
              <span>
                Next:{' '}
                {
                  content.projects[(activeProjectIndex + 1) % content.projects.length]
                    .indexCode
                }
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
