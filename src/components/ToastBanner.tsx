'use client';

import React from 'react';
import { usePortfolio } from '@/components/portfolio-provider';

export function ToastBanner() {
  const { toast } = usePortfolio();

  return (
    <div
      className={`pointer-events-none fixed bottom-20 left-1/2 z-[105] -translate-x-1/2 transition-all duration-300 ease-out-expo md:bottom-8 ${
        toast ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
      role="status"
      aria-live="polite"
    >
      {toast && (
        <div className="flex items-center gap-2.5 rounded-full border border-ink/15 bg-surface/95 px-4 py-2.5 shadow-panel backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: toast.accent || '#C6FF3D' }}
          />
          <span className="whitespace-nowrap font-mono text-xs uppercase tracking-[0.12em] text-ink">
            {toast.message}
          </span>
        </div>
      )}
    </div>
  );
}
