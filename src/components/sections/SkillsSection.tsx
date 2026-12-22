'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, X } from 'lucide-react';
import { content } from '@/data/content';
import { usePortfolio } from '@/components/portfolio-provider';

gsap.registerPlugin(ScrollTrigger);

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const {
    activeSkillCategory,
    setSkillCategory,
    selectedSkill,
    selectSkill,
    highlightedProjectSlugs,
    openProject,
    reducedMotion,
    setCursorLabel,
  } = usePortfolio();

  useEffect(() => {
    if (!sectionRef.current || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.skill-block',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.1,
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

  const visibleCategories =
    activeSkillCategory === 'all'
      ? content.skills
      : content.skills.filter((c) => c.id === activeSkillCategory);

  const matchedProjects = content.projects.filter((p) =>
    highlightedProjectSlugs.includes(p.slug)
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative flex min-h-[100svh] items-center px-4 py-28 sm:px-8 lg:px-14"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        {/* Header & Orbital Filter Tabs */}
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-secondary">
              <span className="h-[1px] w-8 bg-secondary" />
              <span>03 // Orbital Skill Bus</span>
            </div>
            <h2
              id="skills-heading"
              className="font-display text-5xl uppercase leading-[0.94] tracking-tight text-ink sm:text-7xl"
            >
              Select a component
              <br />
              <span className="text-muted">to trace its builds</span>
            </h2>
          </div>

          {/* Orbit filter buttons (min 44px touch targets) */}
          <div
            role="tablist"
            aria-label="Filter skills by layer"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSkillCategory === 'all'}
              onClick={() => setSkillCategory('all')}
              className={`min-h-[44px] rounded-full border px-4 font-mono text-[11px] uppercase tracking-[0.16em] transition duration-200 ${
                activeSkillCategory === 'all'
                  ? 'border-accent bg-accent text-bg'
                  : 'border-ink/15 bg-surface/75 text-ink/85 hover:border-ink/40'
              }`}
            >
              All Layers
            </button>
            {content.skills.map((cat) => {
              const active = activeSkillCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSkillCategory(cat.id)}
                  className="min-h-[44px] rounded-full border px-4 font-mono text-[11px] uppercase tracking-[0.16em] transition duration-200"
                  style={
                    active
                      ? {
                          borderColor: cat.accent,
                          backgroundColor: cat.accent,
                          color: '#07080A',
                        }
                      : {
                          borderColor: 'rgba(242,240,233,0.15)',
                          backgroundColor: 'rgba(17,19,24,0.75)',
                          color: 'rgba(242,240,233,0.85)',
                        }
                  }
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive skill clusters — NO percentage bars */}
        <div
          className={`grid gap-6 ${
            visibleCategories.length === 1
              ? 'max-w-3xl grid-cols-1'
              : 'grid-cols-1 lg:grid-cols-3'
          }`}
        >
          {visibleCategories.map((cat) => (
            <div
              key={cat.id}
              className="skill-block rounded-3xl border border-ink/[0.1] bg-surface/65 p-7 backdrop-blur-md transition duration-300 hover:border-ink/25 sm:p-8"
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.2em]"
                  style={{ color: cat.accent }}
                >
                  {cat.layerCode}
                </span>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: cat.accent }}
                />
              </div>

              <h3 className="font-display text-3xl uppercase tracking-wide text-ink sm:text-4xl">
                {cat.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{cat.description}</p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {cat.items.map((skill) => {
                  const isSelected = selectedSkill?.name === skill.name;
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => selectSkill(skill, activeSkillCategory)}
                      onMouseEnter={() => setCursorLabel('TRACE')}
                      onMouseLeave={() => setCursorLabel('')}
                      aria-pressed={isSelected}
                      className="min-h-[44px] rounded-xl border px-3.5 py-2 text-sm font-medium transition duration-150"
                      style={
                        isSelected
                          ? {
                              borderColor: cat.accent,
                              backgroundColor: `${cat.accent}22`,
                              color: '#F2F0E9',
                              boxShadow: `0 0 24px -8px ${cat.accent}`,
                            }
                          : {
                              borderColor: 'rgba(242,240,233,0.12)',
                              backgroundColor: 'rgba(7,8,10,0.55)',
                              color: 'rgba(242,240,233,0.88)',
                            }
                      }
                    >
                      {skill.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Live connection readout when a skill is selected */}
        <div
          className={`mt-8 overflow-hidden rounded-2xl border transition-all duration-300 ${
            selectedSkill
              ? 'border-accent/40 bg-surface/85 p-5 opacity-100 backdrop-blur-md sm:p-6'
              : 'pointer-events-none border-transparent bg-transparent p-0 opacity-0'
          }`}
          aria-live="polite"
        >
          {selectedSkill && (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  Active node:
                </span>
                <span className="rounded-full bg-accent/15 px-3 py-1 font-mono text-xs text-accent">
                  {selectedSkill.name}
                </span>
                <span className="text-sm text-ink/85">
                  {matchedProjects.length > 0
                    ? `Used across ${matchedProjects.length} project module${
                        matchedProjects.length === 1 ? '' : 's'
                      }`
                    : 'Core foundational capability (no tagged module yet)'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {matchedProjects.map((proj) => (
                  <button
                    key={proj.slug}
                    type="button"
                    onClick={() => openProject(proj.slug)}
                    className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/15 bg-bg/70 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-accent"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: proj.accent }}
                    />
                    <span>{proj.indexCode}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => selectSkill(null)}
                  aria-label="Clear selected skill"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-muted transition hover:border-ink/40 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
