'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Wrench } from 'lucide-react';
import { StaticCoreFallback } from '@/components/core/StaticCoreFallback';
import { sound } from '@/lib/sound';

const BrokenCoreCanvas = dynamic(() => import('@/components/core/BrokenCoreCanvas'), {
  ssr: false,
  loading: () => <StaticCoreFallback broken className="max-w-[280px]" />,
});

export default function NotFoundPage() {
  const router = useRouter();
  const [repairing, setRepairing] = useState(false);

  const handleRepair = () => {
    if (repairing) return;
    setRepairing(true);
    sound.repair();
    window.setTimeout(() => {
      router.push('/');
    }, 850);
  };

  return (
    <div className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-bg px-6 py-16 text-center text-ink">
      <div className="blueprint-grid pointer-events-none fixed inset-0 opacity-50" />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: repairing
            ? 'radial-gradient(circle at 50% 42%, rgba(198,255,61,0.16) 0%, rgba(7,8,10,0) 65%)'
            : 'radial-gradient(circle at 50% 42%, rgba(255,106,43,0.16) 0%, rgba(7,8,10,0) 65%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
        <div
          className={`mb-2 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] ${
            repairing
              ? 'border-accent/50 bg-accent/12 text-accent'
              : 'border-secondary/50 bg-secondary/12 text-secondary'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              repairing ? 'bg-accent' : 'bg-secondary animate-pulse-soft'
            }`}
          />
          <span>{repairing ? 'Reassembling core...' : '404 // Core fracture detected'}</span>
        </div>

        <BrokenCoreCanvas repairing={repairing} />

        <h1 className="font-display text-6xl uppercase leading-[0.9] tracking-tight text-ink sm:text-8xl">
          Module <span className={repairing ? 'text-accent' : 'text-secondary'}>missing</span>
        </h1>

        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
          The route you requested has detached from the assembly. Trigger a repair to
          snap the core back into alignment and return home.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRepair}
            disabled={repairing}
            className="flex min-h-[54px] items-center gap-3 rounded-full bg-accent px-8 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-bg shadow-glow transition hover:opacity-95 disabled:opacity-70"
          >
            {repairing ? (
              <>
                <Wrench className="h-4 w-4 animate-spin" />
                <span>Repairing...</span>
              </>
            ) : (
              <>
                <ArrowLeft className="h-4 w-4" />
                <span>Repair and go home</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
