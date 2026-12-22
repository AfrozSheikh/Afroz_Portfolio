'use client';

import { useEffect, useRef } from 'react';
import { content, type TimelineNode } from '@/data/content';
import { gsap, shortHash } from '@/lib/motion';
import { Accented, ArrowIcon, SectionLabel } from '@/components/primitives';

const KIND_COLOR: Record<TimelineNode['kind'], string> = {
  experience: '#FF5B23',
  education: '#8C6CFF',
  achievement: '#3DF5C8',
};

const REFS: Record<string, string> = {
  'exp-kodeneurons': 'HEAD → main, origin/main',
  'edu-btech': 'tag: b.tech-cse',
  'ach-hackathon': 'tag: hackathon-winner 🏆',
  'ach-gssoc': 'tag: open-source',
  'ach-leetcode': 'branch: dsa',
  'ach-nptel': 'tag: nptel-java',
};

const ROOT_COMMIT = {
  id: 'root',
  period: 'Oct 2023',
  title: 'git init',
  organization: 'Joined GitHub',
  summary: 'First repos: a password generator, web-dev practice tasks — and a lot of curiosity.',
  details: ['creating bugs since 2003'],
};

function Commit({
  hash,
  refLabel,
  color,
  period,
  location,
  title,
  organization,
  summary,
  details,
  link,
}: {
  hash: string;
  refLabel: string;
  color: string;
  period: string;
  location?: string;
  title: string;
  organization: string;
  summary: string;
  details: string[];
  link?: { label: string; url: string };
}) {
  return (
    <li data-commit className="relative pb-16 pl-12 last:pb-0 md:pb-20 md:pl-16">
      <span
        data-commit-dot
        aria-hidden
        className="absolute left-3 top-1 z-10 grid h-4 w-4 -translate-x-1/2 place-items-center rounded-full bg-bg md:left-4"
        style={{ boxShadow: `0 0 0 2px ${color}, 0 0 24px ${color}` }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      </span>
      <div data-commit-body>
        <p className="flex flex-wrap items-baseline gap-x-2 font-mono text-xs">
          <span className="text-[#FFC53D]">commit {hash}</span>
          <span className="text-muted">
            (<span style={{ color }}>{refLabel}</span>)
          </span>
        </p>
        <p className="mt-1 font-mono text-[11px] text-muted">
          Date: {period}
          {location ? ` · ${location}` : ''}
        </p>
        <h3 className="mt-5 font-display text-[clamp(1.7rem,3.2vw,2.8rem)] font-bold leading-[1] tracking-[-0.04em]">{title}</h3>
        <p className="mt-2 font-serif text-lg italic text-muted md:text-xl">{organization}</p>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/80">{summary}</p>
        {details.length > 0 && (
          <ul className="mt-4 space-y-1.5 font-mono text-[12px] leading-relaxed">
            {details.map((d) => (
              <li key={d} className="flex gap-2 text-cyan/90">
                <span className="select-none text-cyan/50">+</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        )}
        {link && (
          <a
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="group mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline"
          >
            {link.label} <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
          </a>
        )}
      </div>
    </li>
  );
}

export function Journey() {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fillRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: listRef.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.5 },
        }
      );
      gsap.utils.toArray<HTMLElement>('[data-commit]').forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 70%' } });
        tl.fromTo(el.querySelector('[data-commit-dot]'), { scale: 0 }, { scale: 1, duration: 0.7, ease: 'back.out(3)' }).fromTo(
          el.querySelector('[data-commit-body]'),
          { opacity: 0, x: 40 },
          { opacity: 1, x: 0, duration: 1, ease: 'expo.out' },
          0.05
        );
      });
      gsap.fromTo(
        '[data-journey-title] [data-line]',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-journey-title]', start: 'top 85%' },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="journey"
      ref={rootRef}
      data-field="4"
      data-field-x="-0.3"
      data-field-o="0.85"
      data-field-mo="0.25"
      className="relative px-[var(--gutter)] py-28 md:py-40"
    >
      <div className="grid gap-14 lg:grid-cols-12">
        <div data-journey-title className="lg:col-span-12">
          <SectionLabel index="04" label="Journey" />
          <p className="mt-8 font-mono text-xs text-muted md:text-sm">
            <span className="text-accent">afroz@dev</span>:<span className="text-secondary">~</span>$ git log --graph --decorate
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.8rem,6.5vw,6.5rem)] font-black leading-[0.88] tracking-[-0.05em]">
            <span className="mask-line">
              <span data-line className="block">
                The commit history
              </span>
            </span>
            <span className="mask-line">
              <span data-line className="block">
                <Accented text="*of me.*" />
              </span>
            </span>
          </h2>
          <div className="mt-8 flex flex-wrap gap-5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            {(Object.keys(KIND_COLOR) as TimelineNode['kind'][]).map((k) => (
              <span key={k} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: KIND_COLOR[k] }} />
                {k}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ol ref={listRef} className="relative">
            <div aria-hidden className="absolute bottom-2 left-3 top-2 w-px bg-line md:left-4">
              <div ref={fillRef} className="h-full w-full origin-top bg-gradient-to-b from-accent via-secondary to-cyan" />
            </div>
            {content.timeline.map((node) => (
              <Commit
                key={node.id}
                hash={shortHash(node.id)}
                refLabel={REFS[node.id] ?? `tag: ${node.kind}`}
                color={KIND_COLOR[node.kind]}
                period={node.period}
                location={node.location}
                title={node.title}
                organization={node.organization}
                summary={node.summary}
                details={node.details}
                link={node.link}
              />
            ))}
            <Commit
              hash="0000001"
              refLabel="root"
              color="#F3EFE7"
              period={ROOT_COMMIT.period}
              title={ROOT_COMMIT.title}
              organization={ROOT_COMMIT.organization}
              summary={ROOT_COMMIT.summary}
              details={ROOT_COMMIT.details}
            />
          </ol>
        </div>
      </div>
    </section>
  );
}
