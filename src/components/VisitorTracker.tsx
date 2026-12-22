'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function VisitorTracker() {
  const pathname = usePathname();
  const lastAttemptRef = useRef<string>('');

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api')) {
      return;
    }

    // Prevent React StrictMode double-fire for the same mount cycle;
    // actual 24-hour deduplication is enforced by the HttpOnly `ev_portfolio_visited` cookie.
    if (lastAttemptRef.current === pathname) {
      return;
    }
    lastAttemptRef.current = pathname;

    const payload = JSON.stringify({
      path: pathname,
      referrer: document.referrer || '',
      screen: `${window.innerWidth}x${window.innerHeight}`,
    });

    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      credentials: 'same-origin',
      keepalive: true,
    }).catch(() => {
      // Never break portfolio UX if tracking fails
    });
  }, [pathname]);

  return null;
}
