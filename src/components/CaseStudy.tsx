'use client';

import { useCallback, useEffect, useRef } from 'react';
import { content, type ProjectItem } from '@/data/content';
import { gsap, lockScroll } from '@/lib/motion';
import { ArrowIcon } from '@/components/primitives';
import { ProjectVisual } from '@/components/ProjectVisual';

const featured = content.projects.filter((p) => p.featured);

export interface ActiveProject {
  project: ProjectItem;
  origin: { x: number; y: number };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div data-cs-reveal>
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">{title}</p>
      <div className="mt-4 text-lg leading-relaxed text-ink/90 md:text-2xl md:leading-snug">{children}</div>
    </div>
  );
}

export function CaseStudy({
  active,
  onClose,
  onNavigate,
}: {
  active: ActiveProject | null;
  onClose: () => void;
  onNavigate: (next: ActiveProject) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const openSlug = useRef<string | null>(null);
  const closing = useRef(false);

  const project = active?.project;

  const radiusFor = (x: number, y: number) =>
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  // Open / swap animation
  useEffect(() => {
    const panel = panelRef.current;
    if (!active || !panel) return;
    const { x, y } = active.origin;
    const firstOpen = openSlug.current === null;
    openSlug.current = active.project.slug;
    closing.current = false;

    // The reveal lives outside the context so swapping projects never re-hides the panel.
    if (firstOpen) {
      lastFocus.current = document.activeElement as HTMLElement;
      lockScroll(true);
      gsap.fromTo(
        panel,
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${radiusFor(x, y)}px at ${x}px ${y}px)`, duration: 1, ease: 'expo.inOut' }
      );
      window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 300);
    } else {
      panel.scrollTo({ top: 0 });
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-cs-title] span',
        { yPercent: 110 },
        { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: firstOpen ? 0.45 : 0.05 }
      );
      gsap.fromTo(
        '[data-cs-fade]',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.06, delay: firstOpen ? 0.6 : 0.15 }
      );
      gsap.utils.toArray<HTMLElement>('[data-cs-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, scroller: panel, start: 'top 88%' },
          }
        );
      });
    }, panel);
    return () => ctx.revert();
  }, [active]);

  const close = useCallback(() => {
    const panel = panelRef.current;
    if (!panel || !active || closing.current) return;
    closing.current = true;
    const { x, y } = active.origin;
    gsap.to(panel, {
      clipPath: `circle(0px at ${x}px ${y}px)`,
      duration: 0.8,
      ease: 'expo.inOut',
      onComplete: () => {
        openSlug.current = null;
        lockScroll(false);
        lastFocus.current?.focus?.({ preventScroll: true });
        onClose();
      },
    });
  }, [active, onClose]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, close]);

  if (!active || !project) return null;

  const idx = featured.findIndex((p) => p.slug === project.slug);
  const next = featured[(idx + 1) % featured.length];
  const titleWords = project.name.split(' ');

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      data-lenis-prevent
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-bg text-ink"
      style={{ clipPath: 'circle(0px at 50% 50%)' }}
    >
      <div
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          background: `radial-gradient(60% 50% at 85% 0%, ${project.accent}30, transparent 70%), radial-gradient(50% 40% at 0% 100%, ${project.accentSecondary}22, transparent 70%)`,
        }}
      />

      <div className="sticky top-0 z-20 flex items-center justify-between bg-bg/70 px-[var(--gutter)] py-4 backdrop-blur-xl">
        <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          Case study · <span className="text-ink">{project.indexCode}</span>
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="group flex h-11 items-center gap-3 rounded-full border border-line-strong bg-bg/60 pl-5 pr-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors hover:border-ink"
        >
          Close
          <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-bg transition-transform duration-500 group-hover:rotate-90">✕</span>
        </button>
      </div>

      <div className="relative px-[var(--gutter)] pb-24">
        <header className="pt-8 md:pt-14">
          <p data-cs-fade className="font-mono text-[11px] uppercase tracking-[0.25em]" style={{ color: project.accent }}>
            {project.category} — {project.year}
          </p>
          <h2
            id="case-study-title"
            data-cs-title
            className="mt-5 flex max-w-[16ch] flex-wrap gap-x-[0.22em] font-display text-[clamp(2.8rem,8.5vw,8.5rem)] font-black leading-[0.88] tracking-[-0.055em]"
          >
            {titleWords.map((w, i) => (
              <span key={`${project.slug}-${i}`} className="mask-line">
                <span className="block">{w}</span>
              </span>
            ))}
          </h2>
          <p data-cs-fade className="mt-8 max-w-3xl text-lg leading-relaxed text-muted md:text-2xl md:leading-snug">
            {project.shortDescription}
          </p>

          <dl data-cs-fade className="mt-10 grid grid-cols-2 gap-6 border-y border-line py-6 font-mono text-[11px] uppercase tracking-[0.2em] md:grid-cols-4">
            <div>
              <dt className="text-muted">Role</dt>
              <dd className="mt-2 normal-case tracking-normal text-ink md:text-sm">{project.role}</dd>
            </div>
            <div>
              <dt className="text-muted">Year</dt>
              <dd className="mt-2 text-ink md:text-sm">{project.year}</dd>
            </div>
            <div>
              <dt className="text-muted">Stack</dt>
              <dd className="mt-2 text-ink md:text-sm">{project.techStack.length} technologies</dd>
            </div>
            <div>
              <dt className="text-muted">Links</dt>
              <dd className="mt-2 flex flex-wrap gap-3 text-ink md:text-sm">
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-accent hover:underline">
                    GitHub ↗
                  </a>
                )}
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-accent hover:underline">
                    Live ↗
                  </a>
                )}
                {!project.githubUrl && !project.liveUrl && <span className="text-muted">Private</span>}
              </dd>
            </div>
          </dl>
        </header>

        <div
          data-cs-fade
          className="relative mt-10 aspect-[4/3] overflow-hidden rounded-[28px] border border-line md:aspect-[16/8]"
          style={{
            background: `radial-gradient(120% 90% at 75% 15%, ${project.accent}40, transparent 60%), radial-gradient(90% 80% at 0% 100%, ${project.accentSecondary}30, transparent 60%), #0b0a11`,
          }}
        >
          <ProjectVisual kind={project.visual} accent={project.accent} accent2={project.accentSecondary} className="absolute inset-0 h-full w-full p-4 md:p-10" />
        </div>

        <div className="mt-16 grid gap-14 md:mt-24 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24" data-cs-reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Built with</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((t) => (
                  <li key={t} className="rounded-full border border-line-strong bg-surface/70 px-3.5 py-1.5 font-mono text-xs">
                    {t}
                  </li>
                ))}
              </ul>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-ink pl-6 pr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-bg"
                >
                  View the code
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-accent transition-transform duration-500 group-hover:rotate-45">
                    <ArrowIcon className="h-4 w-4" />
                  </span>
                </a>
              )}
            </div>
          </aside>

          <div className="space-y-16 lg:col-span-8">
            {project.problem && <Block title="The problem">{project.problem}</Block>}
            <Block title="The solution">{project.solution}</Block>
            <div data-cs-reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">What I built</p>
              <ol className="mt-6 divide-y divide-line border-y border-line">
                {project.highlights.map((h, i) => (
                  <li key={h} className="flex gap-6 py-6">
                    <span className="font-display text-3xl font-black leading-none tracking-[-0.04em] text-outline md:text-5xl">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="pt-1 text-base leading-relaxed text-ink/90 md:text-xl">{h}</span>
                  </li>
                ))}
              </ol>
            </div>
            {project.result && <Block title="The result">{project.result}</Block>}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ project: next, origin: active.origin })}
          className="group mt-24 block w-full border-t border-line pt-10 text-left"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Next project</span>
          <span className="mt-4 flex items-center justify-between gap-6">
            <span className="font-display text-[clamp(2.2rem,6vw,6rem)] font-black leading-[0.9] tracking-[-0.05em] transition-colors duration-500 group-hover:text-accent">
              {next.name}
            </span>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line-strong transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-bg md:h-20 md:w-20">
              <ArrowIcon className="h-6 w-6" />
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
