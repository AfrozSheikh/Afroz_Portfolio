'use client';

import React, { useRef } from 'react';
import { usePortfolio } from '@/components/portfolio-provider';

interface CoreInteractiveZoneProps {
  className?: string;
  label?: string;
}

/**
 * Transparent accessible surface placed over the 3D core:
 * - Drag horizontally/vertically (touch-action: pan-y preserves page scrolling on mobile)
 * - Tap/click quickly 5 times to trigger the particle explosion Easter egg
 */
export function CoreInteractiveZone({
  className = '',
  label = 'Interactive 3D machine core — drag to spin or tap 5 times',
}: CoreInteractiveZoneProps) {
  const { registerCoreTap, setCursorLabel } = usePortfolio();
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    const dist = Math.hypot(
      e.clientX - dragRef.current.startX,
      e.clientY - dragRef.current.startY
    );
    if (dist > 6) dragRef.current.moved = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    window.dispatchEvent(new CustomEvent('core:drag', { detail: { dx, dy } }));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const wasTap = !dragRef.current.moved;
    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (wasTap) registerCoreTap();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      registerCoreTap();
    } else if (e.key === 'ArrowRight') {
      window.dispatchEvent(new CustomEvent('core:drag', { detail: { dx: 24, dy: 0 } }));
    } else if (e.key === 'ArrowLeft') {
      window.dispatchEvent(new CustomEvent('core:drag', { detail: { dx: -24, dy: 0 } }));
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setCursorLabel('DRAG')}
      onMouseLeave={() => setCursorLabel('')}
      className={`select-none rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${className}`}
      style={{ touchAction: 'pan-y' }}
    />
  );
}
