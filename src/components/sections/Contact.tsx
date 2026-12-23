'use client';

import { useEffect, useRef, useState } from 'react';
import { content } from '@/data/content';
import { gsap, prefersReducedMotion, scrollToTarget } from '@/lib/motion';
import { ArrowIcon, LocalTime, Magnetic, SectionLabel } from '@/components/primitives';

const LINES = ["LET'S BUILD", 'SOMETHING', 'WILD.'];

function KineticHeadline() {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const chars = Array.from(root.querySelectorAll<HTMLElement>('[data-char]'));
    const state = chars.map(() => ({ w: 85, g: 760 }));
    let mx = -9999;
    let my = -9999;
    let pointerActive = false;
    let raf = 0;
    let running = false;

    const loop = (t: number) => {
      const rects = chars.map((c) => c.getBoundingClientRect());
      chars.forEach((c, i) => {
        const r = rects[i];
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        const prox = pointerActive ? Math.max(0, 1 - d / 340) : 0;
        const wave = (Math.sin(t * 0.0021 - i * 0.42) + 1) / 2;
        const tw = 72 + prox * 53 + wave * (pointerActive ? 8 : 34);
        const tg = 600 + prox * 300 + wave * (pointerActive ? 40 : 220);
        const s = state[i];
        s.w += (tw - s.w) * 0.14;
        s.g += (tg - s.g) * 0.14;
        c.style.fontVariationSettings = `'wdth' ${s.w.toFixed(1)}, 'wght' ${Math.round(s.g)}`;
        c.style.color = prox > 0.5 ? 'var(--accent)' : '';
      });
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0 });
    io.observe(root);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      pointerActive = true;
    };
    const leave = () => {
      pointerActive = false;
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      stop();
      io.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
  }, []);

  return (
    <h2
      ref={ref}
      aria-label="Let's build something wild."
      className="mt-10 text-center font-display text-[clamp(2.7rem,12.5vw,13rem)] font-black uppercase leading-[0.86] tracking-[-0.03em]"
    >
      {LINES.map((line, li) => (
        <span key={line} aria-hidden className="mask-line">
          <span data-contact-line className="block whitespace-nowrap">
            {line.split('').map((ch, ci) =>
              ch === ' ' ? (
                <span key={ci}> </span>
              ) : (
                <span key={ci} data-char className={`wdth-char ${li === 2 ? 'text-gradient' : ''}`}>
                  {ch}
                </span>
              )
            )}
          </span>
        </span>
      ))}
    </h2>
  );
}

export function Contact() {
  const rootRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const { email } = content.contact;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-contact-line]',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.3,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: rootRef.current, start: 'top 60%' },
        }
      );
      gsap.fromTo(
        '[data-contact-fade]',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-contact-cta]', start: 'top 90%' },
        }
      );
      gsap.fromTo(
        '[data-signoff]',
        { yPercent: 40, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-signoff]', start: 'top bottom', end: 'bottom bottom', scrub: true },
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      navigator.vibrate?.(12);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section
      id="contact"
      ref={rootRef}
      data-field="5"
      data-field-x="0"
      data-field-o="0.9"
      data-field-mo="0.75"
      className="relative overflow-hidden px-[var(--gutter)] pb-6 pt-28 md:pt-40"
    >
      <div className="flex justify-center">
        <SectionLabel index="05" label="Contact" />
      </div>
      <p className="mt-8 text-center font-serif text-xl italic text-muted md:text-3xl">
        Got an idea, a role, or a bug that refuses to die?
      </p>

      <KineticHeadline />

      <div data-contact-cta className="mt-14 flex flex-col items-center gap-10 md:mt-20">
        <div data-contact-fade>
          <Magnetic strength={0.45}>
            <a
              href={`mailto:${email}`}
              data-cursor="Email"
              className="group relative grid h-40 w-40 place-items-center rounded-full bg-accent text-bg shadow-glow transition-transform duration-500 ease-out-expo hover:scale-105 md:h-48 md:w-48"
            >
              <svg viewBox="0 0 100 100" className="spin-slow absolute inset-2" aria-hidden>
                <defs>
                  <path id="cta-circle" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" />
                </defs>
                <text fontSize="8.2" fill="currentColor" className="font-mono">
                  <textPath href="#cta-circle" textLength="248" lengthAdjust="spacing">
                    SAY HELLO • HIRE ME • LET&apos;S TALK •
                  </textPath>
                </text>
              </svg>
              <span className="flex flex-col items-center font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
                <ArrowIcon className="mb-1 h-7 w-7 transition-transform duration-500 group-hover:rotate-45" />
                Email me
              </span>
            </a>
          </Magnetic>
        </div>

        <div data-contact-fade className="flex flex-col items-center gap-3 sm:flex-row">
          <a href={`mailto:${email}`} className="break-all text-center font-display text-xl font-semibold tracking-[-0.02em] underline-offset-[6px] hover:underline md:text-3xl">
            {email}
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors hover:border-ink"
            aria-live="polite"
          >
            {copied ? <span className="text-cyan">Copied ✓</span> : 'Copy'}
          </button>
        </div>

        <ul data-contact-fade className="grid w-full max-w-3xl grid-cols-1 border-t border-line sm:grid-cols-3 sm:border-t-0">
          {content.socials.map((s) => (
            <li key={s.id} className="border-b border-line sm:border-b-0 sm:border-l sm:first:border-l-0">
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-4 px-2 py-4 transition-colors hover:text-accent sm:flex-col sm:py-2 sm:text-center"
              >
                <span className="font-display text-2xl font-bold tracking-[-0.03em]">{s.label}</span>
                <span className="flex items-center gap-2 font-mono text-[11px] text-muted">
                  {s.handle}
                  <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-45" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <p
        data-signoff
        aria-hidden
        className="text-gradient mt-24 select-none text-center font-display text-[21vw] font-black leading-[0.8] tracking-[-0.06em] md:mt-32"
        style={{ fontVariationSettings: "'wdth' 112" }}
      >
        SHEIKH
      </p>

      <footer className="mt-10 grid gap-4 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-muted md:grid-cols-4 md:items-center">
        <span>© 2026 {content.profile.name}</span>
        <span className="md:text-center">Creating bugs since 2003</span>
        <span className="md:text-center">
          {content.profile.shortLocation} · <LocalTime timeZone={content.profile.timezone} /> IST
        </span>
        <button type="button" onClick={() => scrollToTarget(0)} className="flex items-center gap-2 justify-self-start hover:text-ink md:justify-self-end">
          Back to top <ArrowIcon direction="up" className="h-3.5 w-3.5" />
        </button>
      </footer>
    </section>
  );
}
