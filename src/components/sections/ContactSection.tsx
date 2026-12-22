'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { content } from '@/data/content';
import { usePortfolio } from '@/components/portfolio-provider';

export function ContactSection() {
  const { copyEmail, soundOn, toggleSound, reducedMotion, setCursorLabel } =
    usePortfolio();
  const [copied, setCopied] = useState(false);
  const magRef = useRef<HTMLAnchorElement>(null);

  const handleCopy = async () => {
    await copyEmail();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !magRef.current) return;
    const rect = magRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
    magRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMagneticReset = () => {
    if (!magRef.current) return;
    magRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    setCursorLabel('');
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative flex min-h-[100svh] flex-col justify-between px-4 pb-28 pt-28 sm:px-8 md:pb-12 lg:px-14"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center text-center">
        <div className="rounded-[2rem] border border-ink/[0.1] bg-surface/55 px-6 py-12 backdrop-blur-md sm:px-14 sm:py-16">
          <div className="mb-6 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse-soft" />
            <span>06 // Core Reassembled</span>
          </div>

          <h2
            id="contact-heading"
            className="font-display text-6xl uppercase leading-[0.9] tracking-tight text-ink sm:text-8xl lg:text-9xl"
          >
            {content.contact.heading}
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {content.contact.subheading}
          </p>

          {/* Primary magnetic CTA + utility buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              ref={magRef}
              href={`mailto:${content.contact.email}`}
              onPointerMove={handleMagneticMove}
              onPointerEnter={() => setCursorLabel('MAIL')}
              onPointerLeave={handleMagneticReset}
              className="flex min-h-[58px] items-center gap-3 rounded-full bg-accent px-9 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-bg shadow-glow transition-[transform,box-shadow] duration-150 ease-out-quart hover:shadow-[0_0_52px_-4px_rgba(198,255,61,0.55)]"
            >
              <Mail className="h-4 w-4" />
              <span>{content.contact.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              onMouseEnter={() => setCursorLabel('COPY')}
              onMouseLeave={() => setCursorLabel('')}
              className="flex min-h-[58px] items-center gap-2.5 rounded-full border border-ink/20 bg-bg/75 px-7 font-mono text-xs uppercase tracking-[0.16em] text-ink transition duration-200 hover:border-accent/60 hover:text-accent"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-accent" />
                  <span className="text-accent">Email Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Email</span>
                </>
              )}
            </button>

            {/* Resume download button — hidden cleanly when resumeUrl is blank */}
            {content.profile.resumeUrl && (
              <a
                href={content.profile.resumeUrl}
                download
                onMouseEnter={() => setCursorLabel('PDF')}
                onMouseLeave={() => setCursorLabel('')}
                className="flex min-h-[58px] items-center gap-2.5 rounded-full border border-ink/20 bg-bg/75 px-7 font-mono text-xs uppercase tracking-[0.16em] text-ink transition duration-200 hover:border-secondary hover:text-secondary"
              >
                <Download className="h-4 w-4" />
                <span>{content.profile.resumeLabel}</span>
              </a>
            )}
          </div>

          <div className="mt-6 font-mono text-xs text-muted">
            {content.contact.email}
          </div>

          {/* Social links */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 border-t border-ink/10 pt-8">
            {content.socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setCursorLabel('OPEN')}
                onMouseLeave={() => setCursorLabel('')}
                className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/12 bg-bg/60 px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/90 transition duration-200 hover:border-accent/60 hover:text-accent"
              >
                <span>{social.label}</span>
                <span className="hidden text-muted sm:inline">{social.handle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Minimal footer */}
      <footer className="mx-auto mt-14 flex w-full max-w-[1440px] flex-col items-center justify-between gap-4 border-t border-ink/10 pt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-muted sm:flex-row">
        <div>
          © {new Date().getFullYear()} {content.profile.name} — {content.profile.location}
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/quick-view"
            className="flex min-h-[44px] items-center gap-1.5 text-ink/85 transition hover:text-accent"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Quick View</span>
          </Link>
          <button
            type="button"
            onClick={toggleSound}
            className="flex min-h-[44px] items-center gap-1.5 text-ink/85 transition hover:text-accent"
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5 text-accent" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>Sound: {soundOn ? 'On' : 'Off'}</span>
          </button>
        </div>
      </footer>
    </section>
  );
}
