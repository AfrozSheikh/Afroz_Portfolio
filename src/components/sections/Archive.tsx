'use client';

import { useEffect, useRef, useState } from 'react';
import { content } from '@/data/content';
import { gsap, isFinePointer } from '@/lib/motion';
import { ArrowIcon, SectionLabel } from '@/components/primitives';
import { cn } from '@/lib/utils';

const HUES = ['#FF5B23', '#8C6CFF', '#3DF5C8', '#FFC53D', '#FF4FA3', '#4DA3FF'];
const GITHUB = content.socials.find((s) => s.id === 'github')!;

export function Archive({ repoCount }: { repoCount: number }) {
  const rootRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-arch-row]',
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: { trigger: '[data-arch-list]', start: 'top 85%' },
        }
      );
      gsap.fromTo(
        '[data-arch-title] [data-line]',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-arch-title]', start: 'top 85%' },
        }
      );
    }, rootRef);

    // Cursor-following preview card (desktop)
    const preview = previewRef.current;
    let cleanup = () => {};
    if (preview && isFinePointer()) {
      gsap.set(preview, { xPercent: -50, yPercent: -50 });
      const xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
      const yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
      const rTo = gsap.quickTo(preview, 'rotation', { duration: 0.8, ease: 'power3' });
      let lastX = 0;
      const move = (e: PointerEvent) => {
        xTo(Math.min(e.clientX + 170, window.innerWidth - 160));
        yTo(e.clientY);
        rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
        lastX = e.clientX;
      };
      window.addEventListener('pointermove', move, { passive: true });
      cleanup = () => window.removeEventListener('pointermove', move);
    }
    return () => {
      cleanup();
      ctx.revert();
    };
  }, []);

  const hovered = hover !== null ? content.archive[hover] : null;

  return (
    <section id="archive" ref={rootRef} className="relative px-[var(--gutter)] py-28 md:py-40">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div data-arch-title>
          <SectionLabel index="03+" label="Archive" />
          <h2 className="mt-8 font-display text-[clamp(2.8rem,6.5vw,6.5rem)] font-black leading-[0.88] tracking-[-0.05em]">
            <span className="mask-line">
              <span data-line className="block">
                More from
              </span>
            </span>
            <span className="mask-line">
              <span data-line className="block">
                the <em className="font-serif font-normal italic tracking-[-0.02em] text-secondary">lab.</em>
              </span>
            </span>
          </h2>
        </div>
        <a
          href={GITHUB.url}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink"
        >
          All {repoCount} repos on GitHub
          <span className="grid h-9 w-9 place-items-center rounded-full border border-line-strong transition-all duration-500 group-hover:rotate-45 group-hover:border-ink">
            <ArrowIcon className="h-4 w-4" />
          </span>
        </a>
      </div>

      <ul data-arch-list className="mt-14 border-t border-line" onPointerLeave={() => setHover(null)}>
        {content.archive.map((item, i) => {
          const isOpen = open === i;
          const hue = HUES[i % HUES.length];
          return (
            <li key={item.name} data-arch-row className="group relative border-b border-line" onPointerEnter={() => setHover(i)}>
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-out-expo group-hover:scale-y-100"
                style={{ background: `linear-gradient(90deg, ${hue}14, transparent 70%)` }}
              />
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="relative grid w-full grid-cols-[3.2rem_minmax(0,1fr)_auto] items-center gap-3 py-5 text-left md:grid-cols-[5rem_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1fr)_3rem] md:gap-6 md:py-7"
              >
                <span className="font-mono text-[11px] text-muted">{item.year}</span>
                <span className="font-display text-[clamp(1.35rem,3vw,2.6rem)] font-bold leading-tight tracking-[-0.035em] transition-transform duration-500 ease-out-expo group-hover:translate-x-3">
                  {item.name}
                  {item.liveUrl && (
                    <span className="ml-3 inline-flex translate-y-[-0.3em] items-center gap-1 rounded-full border border-cyan/40 px-2 py-0.5 align-middle font-mono text-[9px] font-normal uppercase tracking-[0.2em] text-cyan">
                      <span className="h-1 w-1 rounded-full bg-cyan" /> Live
                    </span>
                  )}
                </span>
                <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] md:block" style={{ color: hue }}>
                  {item.kind}
                </span>
                <span className="hidden truncate font-mono text-[11px] text-muted md:block">{item.techStack.join(' · ')}</span>
                <span
                  className={cn(
                    'grid h-9 w-9 place-items-center justify-self-end rounded-full border border-line-strong text-lg leading-none transition-all duration-500 ease-out-expo',
                    isOpen && 'rotate-45 border-ink bg-ink text-bg'
                  )}
                  aria-hidden
                >
                  +
                </span>
              </button>
              <div
                className="grid transition-[grid-template-rows] duration-500 ease-out-expo"
                style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-5 pb-7 md:grid-cols-[5rem_minmax(0,1.5fr)_minmax(0,1.8fr)] md:gap-6">
                    <span className="hidden md:block" />
                    <p className="max-w-xl text-base leading-relaxed text-muted">
                      <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.2em] md:hidden" style={{ color: hue }}>
                        {item.kind} · {item.techStack.join(' · ')}
                      </span>
                      {item.description}
                    </p>
                    <div className="flex flex-wrap items-start gap-3">
                      {item.liveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          tabIndex={isOpen ? 0 : -1}
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-bg"
                        >
                          Visit live <ArrowIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {item.githubUrl && (
                        <a
                          href={item.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          tabIndex={isOpen ? 0 : -1}
                          className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors hover:border-ink"
                        >
                          Source <ArrowIcon className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {!item.liveUrl && !item.githubUrl && (
                        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Private client work</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Floating preview — desktop only */}
      <div
        ref={previewRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[200px] w-[280px] overflow-hidden rounded-3xl border border-line-strong transition-opacity duration-300 [@media(hover:hover)]:block"
        style={{
          opacity: hovered && open === null ? 1 : 0,
          background: hovered
            ? `radial-gradient(120% 120% at 100% 0%, ${HUES[hover! % HUES.length]}, transparent 70%), #0b0a11`
            : '#0b0a11',
        }}
      >
        {hovered && (
          <div className="flex h-full flex-col justify-between p-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/80">{hovered.kind}</span>
            <div>
              <p className="font-display text-5xl font-black leading-none tracking-[-0.05em]" style={{ fontVariationSettings: "'wdth' 125" }}>
                {hovered.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 3)}
              </p>
              <p className="mt-2 line-clamp-2 text-xs text-ink/80">{hovered.description}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
