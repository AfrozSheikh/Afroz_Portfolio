'use client';

import React, { useState } from 'react';
import { Check, Copy, Download, Mail, Printer } from 'lucide-react';
import { content } from '@/data/content';

export function QuickViewActions() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content.contact.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content.contact.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="no-print flex flex-wrap gap-3">
      <a
        href={`mailto:${content.contact.email}`}
        className="flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-bg transition hover:opacity-90"
      >
        <Mail className="h-4 w-4" />
        <span>Email Me</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/20 bg-surface px-5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-accent/60 hover:text-accent"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-accent" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            <span>Copy Email</span>
          </>
        )}
      </button>

      {content.profile.resumeUrl && (
        <a
          href={content.profile.resumeUrl}
          download
          className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/20 bg-surface px-5 font-mono text-xs uppercase tracking-[0.14em] text-ink transition hover:border-secondary hover:text-secondary"
        >
          <Download className="h-4 w-4" />
          <span>{content.profile.resumeLabel}</span>
        </a>
      )}

      <button
        type="button"
        onClick={() => window.print()}
        className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/15 bg-surface/60 px-5 font-mono text-xs uppercase tracking-[0.14em] text-muted transition hover:border-ink/40 hover:text-ink"
      >
        <Printer className="h-4 w-4" />
        <span>Print</span>
      </button>
    </div>
  );
}
