'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { content, type TimelineNode } from '@/data/content';
import { usePortfolio } from '@/components/portfolio-provider';
import { sound } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger);

const KIND_STYLE: Record<
  TimelineNode['kind'],
  { label: string; color: string }
> = {
  experience: { label: 'Experience', color: '#C6FF3D' },
  achievement: { label: 'Milestone', color: '#FF6A2B' },
  education: { label: 'Education', color: '#4DE1FF' },
};

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGLineElement>(null);
  const { reducedMotion, setCursorLabel } = usePortfolio();
  const [openId, setOpenId] = useState<string>(content.timeline[0]?.id || '');

  useEffect(() => {
    if (!sectionRef.current || !pathRef.current) return;
    if (reducedMotion) {
      pathRef.current.style.strokeDashoffset = '0';
      return;
    }

    const line = pathRef.current;
    const totalLen = 1000;
    line.style.strokeDasharray = `${totalLen}`;
    line.style.strokeDashoffset = `${totalLen}`;

    const ctx = gsap.context(() => {
      gsap.to(line, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.circuit-timeline',
          start: 'top 78%',
          end: 'bottom 68%',
          scrub: 0.6,
        },
      });

      gsap.fromTo(
        '.timeline-node-item',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: '.circuit-timeline',
            start: 'top 78%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const toggleNode = (id: string) => {
    sound.tick();
    setOpenId((prev) => (prev === id ? '' : id));
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      aria-labelledby="experience-heading"
      className="relative flex min-h-[100svh] items-center px-4 py-28 sm:px-8 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-[1440px] gap-12 lg:grid-cols-12">
        {/* Heading column — left spacer lets the exploded 3D stack sit unobstructed on desktop */}
        <div className="lg:col-span-4 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">
              <span className="h-[1px] w-8 bg-cyan" />
              <span>05 // Circuit Spine</span>
            </div>
            <h2
              id="experience-heading"
              className="font-display text-5xl uppercase leading-[0.94] tracking-tight text-ink sm:text-6xl xl:text-7xl"
            >
              Path &amp;
              <br className="hidden lg:block" />{' '}
              <span className="text-muted">credentials</span>
            </h2>
            <p className="mt-5 max-w-xs text-base leading-relaxed text-muted">
              Tap any circuit node to expand details covering engineering work,
              recognition, and academic foundation.
            </p>
          </div>
        </div>

        {/* Right circuit timeline */}
        <div className="lg:col-span-8">
          <div className="circuit-timeline relative pl-10 sm:pl-14">
            {/* Scroll-drawn SVG circuit path */}
            <svg
              className="pointer-events-none absolute bottom-3 left-[13px] top-3 h-[calc(100%-24px)] w-[10px] sm:left-[17px]"
              viewBox="0 0 10 1000"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1="5"
                y1="0"
                x2="5"
                y2="1000"
                stroke="rgba(242,240,233,0.12)"
                strokeWidth="2"
              />
              <line
                ref={pathRef}
                x1="5"
                y1="0"
                x2="5"
                y2="1000"
                stroke="#C6FF3D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>

            <div className="space-y-4">
              {content.timeline.map((node) => {
                const isOpen = openId === node.id;
                const style = KIND_STYLE[node.kind];
                return (
                  <div
                    key={node.id}
                    className="timeline-node-item relative rounded-2xl border border-ink/10 bg-surface/65 backdrop-blur-md transition duration-200 hover:border-ink/25"
                  >
                    {/* Circuit junction dot */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[33px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-bg transition duration-200 sm:-left-[45px]"
                      style={{
                        borderColor: isOpen ? style.color : 'rgba(242,240,233,0.35)',
                        boxShadow: isOpen ? `0 0 16px ${style.color}` : undefined,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: isOpen ? style.color : 'transparent',
                        }}
                      />
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleNode(node.id)}
                      onMouseEnter={() => setCursorLabel(isOpen ? 'FOLD' : 'OPEN')}
                      onMouseLeave={() => setCursorLabel('')}
                      aria-expanded={isOpen}
                      className="flex min-h-[64px] w-full items-start justify-between gap-4 px-5 py-5 text-left sm:px-7"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em]">
                          <span style={{ color: style.color }}>{style.label}</span>
                          <span className="text-ink/25">/</span>
                          <span className="text-muted">{node.period}</span>
                          {node.location && (
                            <>
                              <span className="text-ink/25">/</span>
                              <span className="text-muted">{node.location}</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-2xl uppercase tracking-wide text-ink sm:text-3xl">
                          {node.title}
                        </h3>
                        <div className="text-sm text-muted">{node.organization}</div>
                      </div>

                      <span
                        className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-transform duration-200 ${
                          isOpen ? 'rotate-180 border-accent/60 text-accent' : ''
                        }`}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-out-expo ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-ink/10 px-5 pb-6 pt-4 sm:px-7">
                          <p className="text-base leading-relaxed text-ink/90">
                            {node.summary}
                          </p>
                          {node.details.length > 0 && (
                            <ul className="mt-4 space-y-2">
                              {node.details.map((detail) => (
                                <li
                                  key={detail}
                                  className="flex items-start gap-2.5 text-sm leading-relaxed text-muted"
                                >
                                  <span
                                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: style.color }}
                                  />
                                  <span>{detail}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {node.link && (
                            <a
                              href={node.link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-accent transition hover:underline"
                            >
                              <span>{node.link.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
