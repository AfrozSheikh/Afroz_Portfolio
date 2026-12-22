import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-bg px-6 py-16 text-center text-ink">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 40% at 50% 40%, rgba(255,91,35,0.18), transparent 70%), radial-gradient(40% 40% at 70% 80%, rgba(140,108,255,0.16), transparent 70%)',
        }}
      />
      <div aria-hidden className="grain" />

      <p className="relative font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
        <span className="text-accent">GET</span> {'/this-page'} → <span className="text-accent">404</span>
      </p>
      <h1
        className="text-gradient relative mt-6 font-display text-[clamp(7rem,32vw,22rem)] font-black leading-[0.8] tracking-[-0.07em]"
        style={{ fontVariationSettings: "'wdth' 125" }}
      >
        404
      </h1>
      <p className="relative mt-8 max-w-md text-lg text-muted">
        This route got shipped straight to <span className="font-mono text-ink">/dev/null</span>.{' '}
        <span className="font-serif italic text-ink">Even my bugs have bugs.</span>
      </p>
      <Link
        href="/"
        className="group relative mt-10 inline-flex h-12 items-center gap-3 rounded-full bg-ink pl-6 pr-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-bg"
      >
        Take me home
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent transition-transform duration-500 group-hover:-rotate-45">
          ←
        </span>
      </Link>
    </div>
  );
}
