'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Terminal } from 'lucide-react';
import { content } from '@/data/content';
import { usePortfolio } from '@/components/portfolio-provider';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion } = usePortfolio();
  const hasPhoto = Boolean(content.profile.photoUrl);

  useEffect(() => {
    if (!sectionRef.current || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-line',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        }
      );

      if (hasPhoto) {
        gsap.fromTo(
          '.about-photo-wireframe',
          { opacity: 0.92 },
          {
            opacity: 0,
            duration: 1.0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 68%',
              once: true,
            },
          }
        );
        gsap.fromTo(
          '.about-photo-img',
          { clipPath: 'inset(100% 0% 0% 0%)', filter: 'grayscale(1) contrast(1.15)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            filter: 'grayscale(0.15) contrast(1.04)',
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 68%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [hasPhoto, reducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative flex min-h-[100svh] items-center px-4 py-28 sm:px-8 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-12 lg:grid-cols-12">
        {/* Left copy column — outer shell opens to the right on desktop */}
        <div className="relative z-10 rounded-3xl border border-ink/[0.08] bg-surface/55 p-7 backdrop-blur-md sm:p-10 lg:col-span-6 lg:p-12">
          <div className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            <span className="h-[1px] w-8 bg-accent" />
            <span>02 // Outer Shell Open</span>
          </div>

          <h2
            id="about-heading"
            className="font-display text-5xl uppercase leading-[0.94] tracking-tight text-ink sm:text-7xl"
          >
            Engineering
            <br />
            <span className="text-muted">under the hood</span>
          </h2>

          <div className="mt-8 space-y-5">
            {content.profile.aboutLines.map((line, i) => (
              <p key={i} className="reveal-line-mask text-base leading-relaxed text-ink/90 sm:text-lg">
                <span className="about-line block">{line}</span>
              </p>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3 border-t border-ink/10 pt-6">
            <div className="flex items-center gap-2 rounded-full border border-ink/12 bg-bg/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/85">
              <MapPin className="h-3.5 w-3.5 text-secondary" />
              <span>{content.profile.location}</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-ink/12 bg-bg/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink/85">
              <Terminal className="h-3.5 w-3.5 text-accent" />
              <span>{content.profile.roleDetail}</span>
            </div>
          </div>
        </div>

        {/* Right slot: photo resolves from wireframe ONLY when a real photoUrl is configured */}
        <div className="relative flex items-center justify-center lg:col-span-6">
          {hasPhoto ? (
            <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl border border-ink/15 bg-surface/80 shadow-panel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={content.profile.photoUrl}
                alt={content.profile.photoAlt}
                className="about-photo-img h-full w-full object-cover"
                loading="lazy"
              />
              {/* Wireframe scan grid overlay that dissolves away */}
              <div
                className="about-photo-wireframe blueprint-grid pointer-events-none absolute inset-0 border border-accent/40 bg-bg/75"
                aria-hidden="true"
              >
                <div className="flex h-full items-center justify-center">
                  <svg
                    viewBox="0 0 200 240"
                    className="h-3/4 w-3/4 opacity-70"
                    fill="none"
                  >
                    <ellipse
                      cx="100"
                      cy="86"
                      rx="42"
                      ry="52"
                      stroke="#C6FF3D"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <path
                      d="M32 224 C36 168 64 148 100 148 C136 148 164 168 168 224"
                      stroke="#C6FF3D"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                  </svg>
                </div>
              </div>
              <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-ink/15 bg-bg/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/80 backdrop-blur-sm">
                {content.profile.name}
              </div>
            </div>
          ) : (
            /* When photoUrl is blank, keep space open so the exposed 3D reactor core shines through */
            <div className="hidden h-[420px] w-full items-end justify-end lg:flex">
              <div className="rounded-2xl border border-ink/10 bg-surface/65 px-5 py-3.5 backdrop-blur-md">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                  Core Layer 01–02
                </div>
                <div className="mt-1 font-display text-2xl tracking-wide text-ink">
                  Iris aperture open
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
