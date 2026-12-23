'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { content } from '@/data/content';
import type { LiveStats } from '@/lib/stats';
import { gsap } from '@/lib/motion';
import { SectionLabel } from '@/components/primitives';

function Manifesto() {
  const words = useMemo(() => {
    const out: { text: string; accent: boolean }[] = [];
    content.profile.manifesto.split(/(\*[^*]+\*)/g).forEach((part) => {
      const accent = part.startsWith('*') && part.endsWith('*');
      const clean = accent ? part.slice(1, -1) : part;
      clean
        .split(/\s+/)
        .filter(Boolean)
        .forEach((w) => out.push({ text: w, accent }));
    });
    return out;
  }, []);

  return (
    <p
      data-manifesto
      className="mt-10 font-display text-[clamp(1.7rem,3.7vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]"
    >
      {words.map((w, i) => (
        <span
          key={i}
          data-word
          className={
            w.accent
              ? 'inline-block pr-[0.25em] font-serif font-normal italic tracking-[-0.01em] text-accent opacity-[0.14]'
              : 'inline-block pr-[0.25em] opacity-[0.14]'
          }
        >
          {w.text}
        </span>
      ))}
    </p>
  );
}

function spotlight(e: ReactPointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

function StatTile({ value, prefix = '', suffix = '', label, sub }: { value: number; prefix?: string; suffix?: string; label: string; sub: string }) {
  return (
    <div
      onPointerMove={spotlight}
      data-stat
      className="spotlight group flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface/70 p-5 backdrop-blur-md md:p-7"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">{label}</p>
      <p className="mt-6 font-display text-[clamp(2.2rem,10vw,5rem)] font-black leading-none tracking-[-0.05em] md:mt-8 lg:text-[clamp(2.8rem,5.4vw,5rem)]" style={{ fontVariationSettings: "'wdth' 112" }}>
        {prefix}
        <span data-count={value}>0</span>
        <span className="text-accent">{suffix}</span>
      </p>
      <p className="mt-3 text-sm text-muted">{sub}</p>
    </div>
  );
}

function Heatmap({ days, total }: { days: NonNullable<LiveStats['heatmap']>; total: number | null }) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const { cells, weeks } = useMemo(() => {
    const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const all: ({ date: string; count: number; level: number } | null)[] = [...Array(offset).fill(null), ...days];
    return { cells: all, weeks: Math.ceil(all.length / 7) };
  }, [days]);

  const first = new Date(`${days[0].date}T00:00:00Z`);
  const last = new Date(`${days[days.length - 1].date}T00:00:00Z`);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

  return (
    <div
      ref={wrapRef}
      onPointerMove={spotlight}
      className="spotlight relative mt-4 overflow-hidden rounded-3xl border border-line bg-surface/70 p-5 backdrop-blur-md md:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">Live from GitHub</p>
          <p className="mt-2 font-display text-xl font-bold tracking-[-0.02em] md:text-2xl">
            {total ?? '—'} contributions <span className="font-serif font-normal italic text-muted">in the last year</span>
          </p>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="heat-cell inline-block h-2.5 w-2.5" data-level={l} />
          ))}
          More
        </div>
      </div>
      <div
        className="mt-6 grid gap-[3px] md:gap-1"
        style={{ gridTemplateRows: 'repeat(7, minmax(0, 1fr))', gridAutoFlow: 'column', gridAutoColumns: 'minmax(0, 1fr)' }}
        onPointerLeave={() => setTip(null)}
      >
        {cells.map((c, i) => {
          const week = Math.floor(i / 7);
          const old = week < weeks - 26;
          if (!c) return <span key={i} className={old ? 'max-md:hidden' : undefined} />;
          return (
            <span
              key={i}
              data-heat
              data-level={c.level}
              className={`heat-cell aspect-square ${old ? 'max-md:hidden' : ''}`}
              onPointerEnter={(e) => {
                const host = wrapRef.current!.getBoundingClientRect();
                const r = e.currentTarget.getBoundingClientRect();
                const date = new Date(`${c.date}T00:00:00Z`).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  timeZone: 'UTC',
                });
                setTip({
                  x: r.left - host.left + r.width / 2,
                  y: r.top - host.top,
                  text: `${c.count} contribution${c.count === 1 ? '' : 's'} · ${date}`,
                });
              }}
            />
          );
        })}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        <span className="max-md:hidden">{fmt(first)}</span>
        <span className="md:hidden">Last 6 months</span>
        <span>{fmt(last)}</span>
      </div>
      {tip && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-full bg-ink px-3 py-1 font-mono text-[10px] text-bg"
          style={{ left: tip.x, top: tip.y }}
        >
          {tip.text}
        </div>
      )}
    </div>
  );
}

export function About({ stats }: { stats: LiveStats }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('[data-word]', {
        opacity: 1,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: { trigger: '[data-manifesto]', start: 'top 78%', end: 'bottom 45%', scrub: true },
      });

      gsap.fromTo(
        '[data-stat]',
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-stats]', start: 'top 82%' },
        }
      );

      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        const target = Number(el.dataset.count);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 2,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
          onUpdate: () => {
            el.textContent = Math.round(obj.v).toLocaleString('en-IN');
          },
        });
      });

      gsap.fromTo(
        '[data-heat]',
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          ease: 'back.out(3)',
          stagger: 0.0022,
          scrollTrigger: { trigger: '[data-heat]', start: 'top 88%' },
        }
      );

      gsap.fromTo(
        '[data-orbit-note]',
        { opacity: 0, x: 30 },
        {
          opacity: 1,
          x: 0,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.15,
          scrollTrigger: { trigger: rootRef.current, start: 'top 45%' },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const lc = stats.leetcode;

  return (
    <section
      id="about"
      ref={rootRef}
      data-field="1"
      data-field-x="0.26"
      data-field-o="0.95"
      data-field-mo="0.16"
      className="relative px-[var(--gutter)] py-28 md:py-40"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionLabel index="01" label="About" />
          <Manifesto />
          <p className="mt-10 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {content.profile.aboutLines[1]} Off the keyboard you&apos;ll find me grinding LeetCode, contributing to open source,
            or asking someone for a game of chess.
          </p>
        </div>
        <div className="relative hidden lg:col-span-5 lg:block" aria-hidden>
          <div className="sticky top-1/3 ml-auto mt-[22vh] flex w-fit flex-col items-end gap-24 font-mono text-[10px] uppercase tracking-[0.25em] text-muted">
            <span data-orbit-note className="flex items-center gap-3">
              <span className="h-px w-16 bg-line-strong" /> planet.afroz
            </span>
            <span data-orbit-note className="mr-24 flex items-center gap-3">
              <span className="h-px w-10 bg-line-strong" /> {stats.repos} repos in orbit
            </span>
            <span data-orbit-note className="flex items-center gap-3">
              <span className="h-px w-20 bg-line-strong" /> shipping from IN → everywhere
            </span>
          </div>
        </div>
      </div>

      <div data-stats className="mt-20 grid grid-cols-2 gap-3 md:mt-28 md:gap-4 lg:grid-cols-4">
        <StatTile value={stats.repos} suffix="+" label="Public repos" sub="Projects shipped to GitHub" />
        <StatTile
          value={stats.contributions ?? 548}
          label="Contributions"
          sub="Commits, PRs & issues in 12 months"
        />
        <StatTile value={lc.all} suffix="+" label="LeetCode solved" sub={`${lc.easy} easy · ${lc.medium} medium · ${lc.hard} hard`} />
        <StatTile value={1} prefix="#" label="Hackathon" sub="Winner — AI & Security Day" />
      </div>

      {stats.heatmap && <Heatmap days={stats.heatmap} total={stats.contributions} />}
    </section>
  );
}
