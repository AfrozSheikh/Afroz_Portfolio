'use client';

import { useEffect, useRef, useState } from 'react';
import { content } from '@/data/content';
import { gsap, ScrollTrigger } from '@/lib/motion';
import { Accented, SectionLabel } from '@/components/primitives';
import { cn } from '@/lib/utils';

const layers = content.stack;

function Console({ reached, className }: { reached: number; className?: string }) {
  const total = layers.slice(0, reached).reduce((s, l) => s + l.latency, 0);
  const done = reached >= layers.length + 1;
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-line bg-bg/80 font-mono text-[11px] backdrop-blur-xl md:text-xs', className)}>
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="uppercase tracking-[0.2em]">network · afroz.dev</span>
        <span className={cn('tabular-nums', done ? 'text-cyan' : 'text-accent')}>{total}ms</span>
      </div>
      <ol className="space-y-1.5 px-4 py-3">
        <li className="text-muted">$ curl -X GET https://afroz.dev/hire</li>
        {layers.slice(0, Math.min(reached, layers.length)).map((l) => (
          <li key={l.id} className="flex justify-between gap-3 animate-in fade-in slide-in-from-left-2 duration-500">
            <span className="truncate">
              <span className="text-secondary">[{l.label.toLowerCase()}]</span> {l.log}
            </span>
            <span className="shrink-0 tabular-nums text-muted">{l.latency}ms</span>
          </li>
        ))}
        {done ? (
          <li className="text-cyan animate-in fade-in duration-500">← 200 OK · delivered in {total}ms</li>
        ) : (
          <li className="text-muted">
            <span className="animate-pulse">▍</span>
          </li>
        )}
      </ol>
    </div>
  );
}

/** Compact one-line console for small screens, docked to the bottom like a player bar */
function MiniConsole({ reached }: { reached: number }) {
  const total = layers.slice(0, reached).reduce((s, l) => s + l.latency, 0);
  const current = layers[Math.min(reached, layers.length) - 1];
  const done = reached >= layers.length + 1;
  return (
    <div className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 mt-10 flex items-center justify-between gap-3 rounded-full border border-line-strong bg-bg/90 px-4 py-3 font-mono text-[10px] shadow-panel backdrop-blur-xl lg:hidden">
      <span className="flex min-w-0 items-center gap-2">
        <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', done ? 'bg-cyan' : 'animate-pulse bg-accent')} />
        <span className="truncate">{done ? '← 200 OK — delivered' : current ? current.log : 'waiting for request…'}</span>
      </span>
      <span className={cn('shrink-0 tabular-nums', done ? 'text-cyan' : 'text-accent')}>{total}ms</span>
    </div>
  );
}

export function Stack() {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const packetRef = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const list = listRef.current!;
      ScrollTrigger.create({
        trigger: list,
        start: 'top 55%',
        end: 'bottom 55%',
        scrub: 0.6,
        onUpdate: (self) => {
          const h = list.offsetHeight;
          if (fillRef.current) fillRef.current.style.transform = `scaleY(${self.progress})`;
          if (packetRef.current) packetRef.current.style.transform = `translate(-50%, ${self.progress * h}px)`;
        },
      });

      gsap.utils.toArray<HTMLElement>('[data-pipe]').forEach((node, i) => {
        ScrollTrigger.create({
          trigger: node,
          start: 'top 56%',
          onEnter: () => {
            node.classList.add('is-active');
            setReached((r) => Math.max(r, i + 1));
          },
          onLeaveBack: () => {
            node.classList.remove('is-active');
            setReached(i);
          },
        });
      });

      gsap.fromTo(
        '[data-stack-title] [data-line]',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-stack-title]', start: 'top 80%' },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="stack"
      ref={rootRef}
      data-field="2"
      data-field-x="-0.3"
      data-field-o="0.5"
      data-field-mo="0.14"
      className="relative px-[var(--gutter)] py-28 md:py-40"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionLabel index="02" label="Stack" />
            <h2 data-stack-title className="mt-8 font-display text-[clamp(2.4rem,5.4vw,5.2rem)] font-bold leading-[0.95] tracking-[-0.045em]">
              <span className="mask-line">
                <span data-line className="block">
                  Follow one request
                </span>
              </span>
              <span className="mask-line">
                <span data-line className="block">
                  <Accented text="through my *entire*" />
                </span>
              </span>
              <span className="mask-line">
                <span data-line className="block">
                  stack.
                </span>
              </span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
              Every layer below is something I design, build and ship myself. Keep scrolling — the packet is already in
              flight.
            </p>
            <Console reached={reached} className="mt-10 hidden max-w-md lg:block" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <ol ref={listRef} className="relative">
            <div className="absolute bottom-0 left-5 top-0 w-px bg-line md:left-6" aria-hidden>
              <div ref={fillRef} className="h-full w-full origin-top scale-y-0 bg-gradient-to-b from-accent via-secondary to-cyan" />
            </div>
            <div
              ref={packetRef}
              aria-hidden
              className="absolute left-5 top-0 z-10 w-3.5 md:left-6"
              style={{ transform: 'translate(-50%, 0px)' }}
            >
              <span className="absolute left-1/2 top-0 h-16 w-[3px] -translate-x-1/2 -translate-y-full rounded-full bg-gradient-to-t from-accent to-transparent" />
              <span className="block h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_0_4px_rgba(255,91,35,0.35),0_0_28px_8px_rgba(255,91,35,0.7)]" />
            </div>

            {layers.map((l) => (
              <li key={l.id} data-pipe className="pipe-node relative pb-16 pl-16 md:pb-24 md:pl-24">
                <span className="pipe-dot absolute left-0 top-0 z-[5] grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-bg font-mono text-[11px] text-muted md:h-12 md:w-12">
                  {l.code}
                </span>
                <div className="pipe-body">
                  <p className="flex items-center gap-3 pt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted md:pt-3">
                    <span className="text-accent">{l.label}</span>
                    <span className="h-px w-6 bg-line-strong" />
                    <span>~{l.latency}ms</span>
                  </p>
                  <h3 className="mt-3 font-display text-[clamp(1.8rem,3.4vw,3rem)] font-bold leading-none tracking-[-0.04em]">
                    {l.title}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-muted md:text-base">{l.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {l.skills.map((s, j) => (
                      <li
                        key={s}
                        className="pipe-chip rounded-full border border-line-strong bg-surface/70 px-3.5 py-1.5 font-mono text-[11px] text-ink backdrop-blur"
                        style={{ transitionDelay: `${0.12 + j * 0.05}s` }}
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}

            <li data-pipe className="pipe-node relative pl-16 md:pl-24">
              <span className="pipe-dot absolute left-0 top-0 z-[5] grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-bg font-mono text-[11px] text-muted md:h-12 md:w-12">
                ✓
              </span>
              <div className="pipe-body">
                <p className="pt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-cyan md:pt-3">Response</p>
                <p
                  className="mt-2 font-display text-[clamp(2.6rem,13vw,8rem)] font-black leading-[0.85] tracking-[-0.05em] text-cyan lg:text-[clamp(3.5rem,9vw,8rem)]"
                  style={{ fontVariationSettings: "'wdth' 118" }}
                >
                  200 OK
                </p>
                <p className="mt-4 max-w-md text-base text-muted">
                  Delivered end to end. <span className="font-serif text-lg italic text-ink">That&apos;s what full-stack means to me.</span>
                </p>
              </div>
            </li>
          </ol>
          <MiniConsole reached={reached} />
        </div>
      </div>
    </section>
  );
}
