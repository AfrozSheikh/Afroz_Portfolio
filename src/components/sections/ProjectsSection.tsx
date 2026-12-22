'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Github, X } from 'lucide-react';
import { content } from '@/data/content';
import { coreState } from '@/lib/scene-state';
import { usePortfolio } from '@/components/portfolio-provider';

gsap.registerPlugin(ScrollTrigger);

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const {
    openProject,
    selectedSkill,
    selectSkill,
    highlightedProjectSlugs,
    reducedMotion,
    setCursorLabel,
  } = usePortfolio();

  useEffect(() => {
    if (!sectionRef.current || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.project-module-row',
        { x: -28, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.12,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative flex min-h-[100svh] items-center px-4 py-28 sm:px-8 lg:px-14"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
              <span className="h-[1px] w-8 bg-accent" />
              <span>04 // Cartridge Bay</span>
            </div>
            <h2
              id="projects-heading"
              className="font-display text-5xl uppercase leading-[0.94] tracking-tight text-ink sm:text-7xl"
            >
              Extracted
              <br />
              <span className="text-muted">project modules</span>
            </h2>
          </div>

          {selectedSkill && (
            <button
              type="button"
              onClick={() => selectSkill(null)}
              className="flex min-h-[44px] items-center gap-2 self-start rounded-full border border-accent/50 bg-accent/12 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-accent transition hover:bg-accent/20 sm:self-auto"
            >
              <span>Filtered: {selectedSkill.name}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Stacked blueprint module rows — NOT a generic card grid */}
        <div className="divide-y divide-ink/12 border-y border-ink/12 lg:max-w-[78%]">
          {content.projects.map((project, idx) => {
            const isHighlighted =
              highlightedProjectSlugs.length === 0 ||
              highlightedProjectSlugs.includes(project.slug);
            const isFocusedMatch =
              highlightedProjectSlugs.length > 0 &&
              highlightedProjectSlugs.includes(project.slug);

            return (
              <article
                key={project.slug}
                onMouseEnter={() => {
                  coreState.activeProjectIndex = idx;
                  setCursorLabel('OPEN');
                }}
                onMouseLeave={() => {
                  coreState.activeProjectIndex = -1;
                  setCursorLabel('');
                }}
                className={`project-module-row group relative overflow-hidden transition-all duration-300 ${
                  isHighlighted ? 'opacity-100' : 'opacity-40'
                }`}
              >
                {/* Glowing left accent rail */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-[3px] transition-all duration-200 group-hover:w-[5px]"
                  style={{
                    backgroundColor: project.accent,
                    boxShadow: isFocusedMatch
                      ? `0 0 24px ${project.accent}`
                      : undefined,
                  }}
                />

                <div className="flex flex-col gap-6 bg-surface/45 py-8 pl-6 pr-4 backdrop-blur-md transition duration-200 group-hover:bg-surface/80 sm:flex-row sm:items-center sm:justify-between sm:pl-9 sm:pr-7 sm:py-10">
                  <button
                    type="button"
                    onClick={() => openProject(idx)}
                    className="flex-1 text-left focus-visible:outline-offset-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      <span
                        className="font-mono text-xs tracking-[0.2em]"
                        style={{ color: project.accent }}
                      >
                        {project.indexCode}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-ink/25" />
                      <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">
                        {project.role}
                      </span>
                      {isFocusedMatch && (
                        <span
                          className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em]"
                          style={{
                            borderColor: `${project.accent}70`,
                            color: project.accent,
                          }}
                        >
                          Matches {selectedSkill?.name}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-ink transition-transform duration-200 group-hover:translate-x-1 sm:text-5xl">
                      {project.name}
                    </h3>

                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
                      {project.shortDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-ink/10 bg-bg/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/80"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </button>

                  {/* Explicit actions — always visible, zero hover-only traps */}
                  <div className="flex shrink-0 items-center gap-2.5 sm:flex-col sm:items-end">
                    <button
                      type="button"
                      onClick={() => openProject(idx)}
                      className="flex min-h-[48px] items-center gap-2 rounded-full border border-ink/20 bg-bg/85 px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition duration-200 hover:border-accent hover:text-accent"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: project.accent }}
                      />
                      <span>Case Study</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>

                    {(project.githubUrl || project.liveUrl) && (
                      <div className="flex items-center gap-2">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.name} on GitHub`}
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-bg/60 text-muted transition hover:border-ink/40 hover:text-ink"
                          >
                            <Github className="h-4 w-4" />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Live demo of ${project.name}`}
                            className="flex h-11 items-center gap-1.5 rounded-full border border-ink/15 bg-bg/60 px-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition hover:border-ink/40 hover:text-ink"
                          >
                            <span>Live</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
