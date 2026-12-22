'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { content, type ProjectItem } from '@/data/content';
import { gsap } from '@/lib/motion';
import { ArrowIcon, SectionLabel } from '@/components/primitives';
import { ProjectVisual } from '@/components/ProjectVisual';

export type OpenProject = (project: ProjectItem, origin: { x: number; y: number }) => void;

const featured = content.projects.filter((p) => p.featured);

function ProjectCard({ project, index, onOpen }: { project: ProjectItem; index: number; onOpen: OpenProject }) {
  const num = String(index + 1).padStart(2, '0');
  return (
    <article
      data-card
      className="relative shrink-0 [perspective:1400px] max-lg:sticky max-lg:top-[calc(5rem+var(--i)*14px)] max-lg:mb-8 lg:h-[76vh] lg:max-h-[760px] lg:w-[min(76vw,1120px)]"
      style={{ '--i': index } as CSSProperties}
    >
      <div
        data-card-inner
        className="group relative h-full overflow-hidden rounded-[28px] border border-line bg-surface shadow-panel transition-colors duration-500 hover:border-line-strong lg:bg-surface/90 lg:backdrop-blur-xl"
      >
        <div className="grid h-full lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.18fr)]">
          <div className="order-2 flex flex-col p-6 md:p-9 lg:order-1">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              <span>{project.indexCode}</span>
              <span>{project.year}</span>
            </div>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] lg:mt-auto" style={{ color: project.accent }}>
              {project.category}
            </p>
            <h3 className="mt-3 font-display text-[clamp(2rem,3.5vw,3.7rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">
              {project.name}
            </h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted md:text-base">{project.shortDescription}</p>
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {project.techStack.slice(0, 5).map((t) => (
                <li key={t} className="rounded-full border border-line px-3 py-1 font-mono text-[10px] text-ink/80">
                  {t}
                </li>
              ))}
            </ul>
            <span className="mt-8 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-line-strong transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
                <ArrowIcon className="h-4 w-4" />
              </span>
              Read case study
            </span>
          </div>
          <div
            className="relative order-1 overflow-hidden max-lg:aspect-[4/3] lg:order-2"
            style={{
              background: `radial-gradient(120% 90% at 75% 15%, ${project.accent}38, transparent 60%), radial-gradient(90% 80% at 0% 100%, ${project.accentSecondary}2b, transparent 60%), #0b0a11`,
            }}
          >
            <span
              aria-hidden
              className="text-outline pointer-events-none absolute -left-1 -top-5 font-display text-[clamp(7rem,15vw,14rem)] font-black leading-none tracking-[-0.06em]"
            >
              {num}
            </span>
            <div data-visual className="absolute inset-0 p-4 md:p-8">
              <ProjectVisual
                kind={project.visual}
                accent={project.accent}
                accent2={project.accentSecondary}
                className="h-full w-full transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
              />
            </div>
          </div>
        </div>
        <div data-card-shade aria-hidden className="pointer-events-none absolute inset-0 z-[5] bg-bg opacity-0 lg:hidden" />
        <button
          type="button"
          data-cursor="Open"
          aria-label={`Open case study: ${project.name}`}
          onClick={(e) => onOpen(project, { x: e.clientX, y: e.clientY })}
          className="absolute inset-0 z-10 rounded-[28px]"
        />
      </div>
    </article>
  );
}

export function Work({ onOpen }: { onOpen: OpenProject }) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-card]');

      gsap.fromTo(
        '[data-work-title] [data-line]',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-work-title]', start: 'top 85%' },
        }
      );

      mm.add('(min-width: 1024px)', () => {
        const track = trackRef.current!;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinRef.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
              if (countRef.current) {
                const i = Math.min(featured.length, Math.max(1, Math.ceil(self.progress * featured.length)));
                countRef.current.textContent = String(i).padStart(2, '0');
              }
            },
          },
        });

        const cleanups: (() => void)[] = [];
        cards.forEach((card) => {
          const inner = card.querySelector<HTMLElement>('[data-card-inner]')!;
          const visual = card.querySelector<HTMLElement>('[data-visual]')!;
          gsap.fromTo(
            visual,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: 'none',
              scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
            }
          );
          gsap.fromTo(
            inner,
            { rotateY: -14, rotateZ: 2, scale: 0.88, opacity: 0.4 },
            {
              rotateY: 0,
              rotateZ: 0,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 105%', end: 'left 45%', scrub: true },
            }
          );

          // Pointer tilt
          gsap.set(visual, { transformPerspective: 900 });
          const rx = gsap.quickTo(visual, 'rotationX', { duration: 0.6, ease: 'power3' });
          const ry = gsap.quickTo(visual, 'rotationY', { duration: 0.6, ease: 'power3' });
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 10);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener('pointermove', move);
          card.addEventListener('pointerleave', leave);
          cleanups.push(() => {
            card.removeEventListener('pointermove', move);
            card.removeEventListener('pointerleave', leave);
          });
        });
        return () => cleanups.forEach((fn) => fn());
      });

      mm.add('(max-width: 1023px)', () => {
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const trigger = { trigger: next, start: 'top 92%', end: 'top 20%', scrub: true };
          gsap.to(card.querySelector('[data-card-inner]'), { scale: 0.9, ease: 'none', scrollTrigger: trigger });
          gsap.to(card.querySelector('[data-card-shade]'), { opacity: 0.72, ease: 'none', scrollTrigger: { ...trigger } });
        });
      });
    }, rootRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="work"
      ref={rootRef}
      data-field="3"
      data-field-x="0"
      data-field-o="0.6"
      data-field-mo="0.28"
      className="relative"
    >
      <div ref={pinRef} className="relative lg:h-screen lg:overflow-hidden">
        <div
          ref={trackRef}
          className="flex flex-col px-[var(--gutter)] pt-24 will-change-transform lg:h-full lg:flex-row lg:items-center lg:gap-[4vw] lg:pl-[6vw] lg:pr-[8vw] lg:pt-0"
        >
          <div data-work-title className="mb-12 flex shrink-0 flex-col justify-center lg:mb-0 lg:w-[34vw]">
            <SectionLabel index="03" label="Selected work" />
            <h2 className="mt-8 font-display text-[clamp(3.2rem,7.4vw,8rem)] font-black leading-[0.86] tracking-[-0.055em]">
              <span className="mask-line">
                <span data-line className="block">
                  Things
                </span>
              </span>
              <span className="mask-line">
                <span data-line className="block">
                  I&apos;ve{' '}
                  <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">shipped.</em>
                </span>
              </span>
            </h2>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-muted">
              {featured.length} builds across SaaS, AI, real-time and geo. Open any card for the full case study.
            </p>
            <p className="mt-10 hidden items-center gap-4 font-mono text-[11px] uppercase tracking-[0.25em] text-muted lg:flex">
              Keep scrolling <span className="h-px w-20 bg-line-strong" /> <ArrowIcon direction="right" className="h-4 w-4" />
            </p>
          </div>

          {featured.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} onOpen={onOpen} />
          ))}

          <div className="hidden shrink-0 flex-col justify-center lg:flex lg:w-[26vw]">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">That&apos;s not all</p>
            <p className="mt-4 font-display text-[clamp(2.4rem,4vw,4.4rem)] font-black leading-[0.9] tracking-[-0.05em]">
              {content.archive.length}+ more in the <em className="font-serif font-normal italic text-accent">archive</em> below.
            </p>
            <ArrowIcon direction="down" className="mt-8 h-10 w-10 text-accent" />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-[6vw] bottom-8 hidden items-center gap-6 font-mono text-[11px] uppercase tracking-[0.25em] text-muted lg:flex">
          <span>
            <span ref={countRef} className="text-ink">
              01
            </span>{' '}
            / {String(featured.length).padStart(2, '0')}
          </span>
          <span className="h-px flex-1 bg-line">
            <span ref={barRef} className="block h-full origin-left scale-x-0 bg-accent" />
          </span>
          <span>Selected work</span>
        </div>
      </div>
    </section>
  );
}
