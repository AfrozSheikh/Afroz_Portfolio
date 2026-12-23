'use client';

import { useEffect, useRef, useState } from 'react';
import { content } from '@/data/content';
import { gsap, ScrollTrigger, lockScroll, scrollToTarget } from '@/lib/motion';
import { ArrowIcon, LocalTime, Magnetic } from '@/components/primitives';
import { cn } from '@/lib/utils';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'work', label: 'Work' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

export function Nav({ visible }: { visible: boolean }) {
  const barRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);
  const openRef = useRef(false);

  // Reveal + hide-on-scroll + progress + active section
  useEffect(() => {
    if (!visible) return;
    const bar = barRef.current!;
    const ctx = gsap.context(() => {
      gsap.fromTo(bar, { yPercent: -120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: 0.5 });

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`;
          const isScrolled = self.scroll() > 40;
          if (isScrolled !== scrolledRef.current) {
            scrolledRef.current = isScrolled;
            setScrolled(isScrolled);
          }
          if (openRef.current) return;
          const hide = self.direction === 1 && self.scroll() > 240;
          gsap.to(bar, { yPercent: hide ? -120 : 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
        },
      });

      LINKS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (self.isActive) setActive(id);
          },
        });
      });
      ScrollTrigger.create({
        trigger: '#top',
        start: 'top top',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(''),
      });
    });
    return () => ctx.revert();
  }, [visible]);

  // Fullscreen menu animation
  useEffect(() => {
    openRef.current = open;
    const menu = menuRef.current;
    if (!menu) return;
    const btn = toggleRef.current!.getBoundingClientRect();
    const cx = btn.left + btn.width / 2;
    const cy = btn.top + btn.height / 2;
    const radius = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
    lockScroll(open);
    if (open) {
      gsap.set(menu, { visibility: 'visible' });
      gsap.fromTo(
        menu,
        { clipPath: `circle(0px at ${cx}px ${cy}px)` },
        { clipPath: `circle(${radius}px at ${cx}px ${cy}px)`, duration: 0.9, ease: 'expo.inOut' }
      );
      gsap.fromTo(
        menu.querySelectorAll('[data-menu-item]'),
        { yPercent: 120, rotate: 4 },
        { yPercent: 0, rotate: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.3 }
      );
      gsap.fromTo(menu.querySelectorAll('[data-menu-fade]'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.6, stagger: 0.05 });
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    gsap.to(menu, {
      clipPath: `circle(0px at ${cx}px ${cy}px)`,
      duration: 0.7,
      ease: 'expo.inOut',
      onComplete: () => {
        gsap.set(menu, { visibility: 'hidden' });
      },
    });
  }, [open]);

  const go = (id: string) => {
    const wasOpen = open;
    setOpen(false);
    window.setTimeout(() => scrollToTarget(id === 'top' ? 0 : `#${id}`), wasOpen ? 450 : 0);
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]">
        <div ref={progressRef} className="h-full origin-left scale-x-0 bg-gradient-to-r from-accent via-secondary to-cyan" />
      </div>

      <header
        ref={barRef}
        className="fixed inset-x-0 top-0 z-[75] opacity-0"
        style={{ visibility: visible ? 'visible' : 'hidden' }}
      >
        <div
          className={cn(
            'flex items-center justify-between gap-4 border-b px-[var(--gutter)] transition-[background-color,border-color,padding] duration-500',
            scrolled && !open
              ? 'border-line bg-bg/75 py-3 backdrop-blur-xl md:py-3.5'
              : 'border-transparent py-4 md:py-5'
          )}
        >
          <button
            type="button"
            onClick={() => go('top')}
            className={cn(
              'group flex items-center gap-2 font-display text-lg font-black tracking-[-0.04em] transition-colors md:text-xl',
              open ? 'text-bg' : 'text-ink'
            )}
            aria-label="Back to top"
          >
            <span className="relative inline-flex overflow-hidden">
              <span className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">AFROZ</span>
              <span className="absolute left-0 top-full transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">
                SHEIKH
              </span>
            </span>
            <sup className="font-mono text-[9px] font-normal tracking-normal">®</sup>
          </button>

          <nav
            aria-label="Primary"
            className={cn(
              'hidden items-center gap-1 rounded-full border border-line bg-bg/40 p-1 backdrop-blur-md transition-opacity lg:flex',
              open && 'pointer-events-none opacity-0'
            )}
          >
            {LINKS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => go(l.id)}
                className={cn(
                  'relative rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors duration-300',
                  active === l.id ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                )}
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span
              className={cn(
                'hidden items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors md:inline-flex',
                open ? 'border-bg/30 text-bg' : 'border-line bg-bg/40 text-ink backdrop-blur-md'
              )}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
              </span>
              Open to work
            </span>
            <Magnetic strength={0.4}>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="site-menu"
                className={cn(
                  'flex h-11 items-center gap-3 rounded-full pl-4 pr-3 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-500',
                  open ? 'bg-bg text-ink' : 'bg-ink text-bg'
                )}
              >
                <span>{open ? 'Close' : 'Menu'}</span>
                <span className="relative block h-3 w-4">
                  <span
                    className={cn(
                      'absolute left-0 block h-[1.5px] w-full bg-current transition-all duration-500 ease-out-expo',
                      open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-[2px]'
                    )}
                  />
                  <span
                    className={cn(
                      'absolute left-0 block h-[1.5px] w-full bg-current transition-all duration-500 ease-out-expo',
                      open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-[2px]'
                    )}
                  />
                </span>
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      <div
        id="site-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className="fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto bg-accent px-[var(--gutter)] pb-8 pt-24 text-bg"
        style={{ visibility: 'hidden', clipPath: 'circle(0px at 100% 0%)' }}
        data-lenis-prevent
      >
        <ul className="flex flex-col">
          {LINKS.map((l, i) => (
            <li key={l.id} className="overflow-hidden border-b border-bg/15">
              <button
                type="button"
                data-menu-item
                tabIndex={open ? 0 : -1}
                onClick={() => go(l.id)}
                className="group flex w-full items-baseline justify-between gap-4 py-2 text-left md:py-1"
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-mono text-xs">0{i + 1}</span>
                  <span
                    className="font-display text-[clamp(3rem,11vw,8.5rem)] font-black uppercase leading-[0.9] tracking-[-0.04em] transition-[font-variation-settings] duration-500 ease-out-expo"
                    style={{ fontVariationSettings: "'wdth' 100" }}
                    onPointerEnter={(e) => (e.currentTarget.style.fontVariationSettings = "'wdth' 125")}
                    onPointerLeave={(e) => (e.currentTarget.style.fontVariationSettings = "'wdth' 100")}
                  >
                    {l.label}
                  </span>
                </span>
                <ArrowIcon className="h-8 w-8 -translate-x-4 opacity-0 transition-all duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100 md:h-14 md:w-14" />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid gap-6 font-mono text-xs uppercase tracking-[0.18em] md:grid-cols-3">
          <div data-menu-fade>
            <p className="opacity-60">Say hello</p>
            <a href={`mailto:${content.contact.email}`} tabIndex={open ? 0 : -1} className="mt-2 block break-all normal-case tracking-normal underline-offset-4 hover:underline md:text-sm">
              {content.contact.email}
            </a>
          </div>
          <div data-menu-fade>
            <p className="opacity-60">Elsewhere</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              {content.socials.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} className="hover:underline">
                  {s.label} ↗
                </a>
              ))}
            </div>
          </div>
          <div data-menu-fade className="md:text-right">
            <p className="opacity-60">{content.profile.shortLocation}</p>
            <LocalTime timeZone={content.profile.timezone} className="mt-2 block" />
          </div>
        </div>
      </div>
    </>
  );
}
