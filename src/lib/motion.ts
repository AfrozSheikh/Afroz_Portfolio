'use client';

import { useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger };

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Shared, mutable state read every frame by the particle field.
 * GSAP tweens write to it from scroll; the WebGL loop only reads.
 */
export const field = {
  /** 0..5 — which formation the particles are morphing toward */
  morph: 0,
  /** horizontal offset as a fraction of the visible width */
  offsetX: 0,
  opacity: 1,
  /** 0 = scattered nebula, 1 = assembled */
  intro: 0,
};

export const FIELD_SHAPES = ['name', 'planet', 'code', 'galaxy', 'helix', 'portal'] as const;

let lenisInstance: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function getLenis() {
  return lenisInstance;
}

export function scrollToTarget(target: string | number | HTMLElement, offset = 0) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      offset,
      duration: 1.6,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Freeze page scroll while an overlay owns the screen. */
export function lockScroll(locked: boolean) {
  if (lenisInstance) {
    if (locked) lenisInstance.stop();
    else lenisInstance.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isFinePointer() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function isCoarsePointer() {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

/**
 * Device tilt from the gyroscope, normalised to -1..1 around wherever the
 * phone was first held. Read every frame by the particle field and the cards.
 */
export const tilt = { x: 0, y: 0, active: false };

let tiltBound = false;

/** Fired on window once the gyroscope is live. */
export const TILT_EVENT = 'afroz:tilt';

type OrientationPermission = { requestPermission?: () => Promise<'granted' | 'denied'> };

/** iOS only exposes the gyroscope after an explicit, user-initiated permission prompt. */
export function tiltNeedsPermission() {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return false;
  return typeof (DeviceOrientationEvent as unknown as OrientationPermission).requestPermission === 'function';
}

export function isTiltEnabled() {
  return tiltBound;
}

export async function enableTilt(): Promise<boolean> {
  if (tiltBound) return true;
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return false;
  const DOE = DeviceOrientationEvent as unknown as OrientationPermission;
  if (typeof DOE.requestPermission === 'function') {
    try {
      if ((await DOE.requestPermission()) !== 'granted') return false;
    } catch {
      return false;
    }
  }
  const clamp = gsap.utils.clamp(-1, 1);
  let beta0: number | null = null;
  let gamma0 = 0;
  window.addEventListener(
    'deviceorientation',
    (e) => {
      if (e.beta == null || e.gamma == null) return;
      if (beta0 === null) {
        beta0 = e.beta;
        gamma0 = e.gamma;
      }
      // Slowly re-centre so a new resting angle becomes neutral
      beta0 += (e.beta - beta0) * 0.004;
      gamma0 += (e.gamma - gamma0) * 0.004;
      tilt.x = clamp((e.gamma - gamma0) / 22);
      tilt.y = clamp((e.beta - beta0) / 22);
      tilt.active = true;
    },
    { passive: true }
  );
  tiltBound = true;
  window.dispatchEvent(new Event(TILT_EVENT));
  return true;
}

/** Tiny deterministic hash → hex string, used for fake commit hashes. */
export function shortHash(input: string, length = 7) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')).slice(0, length);
}
