'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { field, tilt } from '@/lib/motion';

interface ParticleFieldProps {
  onReady?: () => void;
  onFail?: () => void;
}

const FOV = 35;
const CAM_Z = 10;
const SHAPE_COUNT = 6;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uIntro;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform vec2 uMouse;
  uniform float uMouseStrength;
  uniform float uMouseRadius;
  uniform vec2 uShockPos;
  uniform float uShockT;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uSpan;

  attribute vec3 aS1;
  attribute vec3 aS2;
  attribute vec3 aS3;
  attribute vec3 aS4;
  attribute vec3 aS5;
  attribute vec3 aScatter;
  attribute float aRand;
  attribute float aScale;

  varying vec3 vColor;
  varying float vAlpha;

  mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
  mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
  mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }

  float stage(float m, float k) {
    float t = clamp((m - k) * 1.35 - aRand * 0.35, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  void main() {
    // Each formation breathes / spins on its own axis
    vec3 s1 = rotY(uTime * 0.22) * aS1;
    vec3 s2 = rotY(sin(uTime * 0.45) * 0.32) * aS2;
    vec3 s3 = rotX(1.05) * rotY(uTime * 0.09) * aS3;
    vec3 s4 = rotY(uTime * 0.38) * aS4;
    vec3 s5 = rotZ(uTime * 0.12) * rotX(sin(uTime * 0.3) * 0.18) * aS5;

    vec3 p = position;
    float t; float swirl = 0.0;
    t = stage(uMorph, 0.0); p = mix(p, s1, t); swirl = max(swirl, sin(t * 3.14159));
    t = stage(uMorph, 1.0); p = mix(p, s2, t); swirl = max(swirl, sin(t * 3.14159));
    t = stage(uMorph, 2.0); p = mix(p, s3, t); swirl = max(swirl, sin(t * 3.14159));
    t = stage(uMorph, 3.0); p = mix(p, s4, t); swirl = max(swirl, sin(t * 3.14159));
    t = stage(uMorph, 4.0); p = mix(p, s5, t); swirl = max(swirl, sin(t * 3.14159));

    // Swarm turbulence while travelling between formations
    vec3 dir = normalize(vec3(sin(aRand * 91.7), cos(aRand * 47.3), sin(aRand * 13.1 + 1.0)));
    p += dir * swirl * (0.5 + aRand) * 0.9;
    p = rotY(swirl * (aRand - 0.5) * 1.4) * p;

    // Idle drift so nothing is ever perfectly still
    p += vec3(
      sin(uTime * 0.7 + aRand * 20.0),
      cos(uTime * 0.6 + aRand * 13.0),
      sin(uTime * 0.5 + aRand * 7.0)
    ) * 0.022;

    // Intro: assemble from a scattered nebula
    float ti = clamp(uIntro * 1.6 - aRand * 0.6, 0.0, 1.0);
    ti = 1.0 - pow(1.0 - ti, 3.0);
    p = mix(aScatter, p, ti);

    vec4 world = modelMatrix * vec4(p, 1.0);

    // Pointer repulsion
    vec2 md = world.xy - uMouse;
    float mdist = length(md);
    float force = (1.0 - smoothstep(0.0, uMouseRadius, mdist)) * uMouseStrength;
    world.xy += normalize(md + 1e-4) * force * 0.6;
    world.z += force * 1.4;

    // Tap / click shockwave ring
    vec2 sd = world.xy - uShockPos;
    float sdist = length(sd);
    float wave = exp(-pow((sdist - uShockT * 7.0) * 1.8, 2.0)) * exp(-uShockT * 1.4);
    world.xy += normalize(sd + 1e-4) * wave * 0.9;
    world.z += wave * 1.2;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z) * (1.0 + force * 0.9 + wave * 1.6);

    float g = smoothstep(-uSpan, uSpan, world.x + (aRand - 0.5) * uSpan * 0.45 + world.y * 0.35);
    vec3 col = mix(uColorA, uColorB, g);
    col = mix(col, vec3(1.0, 0.96, 0.9), step(0.955, aRand) * 0.75);
    col = mix(col, uColorC, clamp(force * 1.2 + wave, 0.0, 1.0));
    vColor = col;
    vAlpha = uOpacity * (0.5 + aRand * 0.5) * (0.35 + ti * 0.65);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float a = pow(core, 1.8);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * (0.75 + core * 0.55), a * vAlpha);
  }
`;

// ---------------------------------------------------------------------------
// Shape generators — all return Float32Array(count * 3) in world units
// ---------------------------------------------------------------------------

function sampleText(
  text: string,
  count: number,
  targetWidth: number,
  weight: number,
  family: string,
  yOffset = 0,
  maxHeight = Infinity,
  depth = 0.3
): Float32Array {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const out = new Float32Array(count * 3);
  if (!ctx) return out;

  const fontSize = 240;
  const font = `${weight} ${fontSize}px ${family}`;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width + 60);
  const h = Math.ceil(fontSize * 1.4);
  canvas.width = w;
  canvas.height = h;
  ctx.font = font;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2);

  const data = ctx.getImageData(0, 0, w, h).data;
  const pts: number[] = [];
  let minX = w, maxX = 0, minY = h, maxY = 0;
  const step = 2;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        pts.push(x, y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const n = pts.length / 2;
  if (n === 0) return out;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const scale = Math.min(targetWidth / Math.max(1, maxX - minX), maxHeight / Math.max(1, maxY - minY));
  for (let i = 0; i < count; i++) {
    const j = (Math.random() * n) | 0;
    out[i * 3] = (pts[j * 2] - cx + (Math.random() - 0.5) * step) * scale;
    out[i * 3 + 1] = -(pts[j * 2 + 1] - cy + (Math.random() - 0.5) * step) * scale + yOffset;
    out[i * 3 + 2] = (Math.random() - 0.5) * depth;
  }
  return out;
}

function planet(count: number, r: number): Float32Array {
  const out = new Float32Array(count * 3);
  const sphereCount = Math.floor(count * 0.74);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    let x: number, y: number, z: number;
    if (i < sphereCount) {
      const yy = 1 - (i / (sphereCount - 1)) * 2;
      const rad = Math.sqrt(1 - yy * yy);
      const th = golden * i;
      const rr = r * (1 + (Math.random() - 0.5) * 0.05);
      x = Math.cos(th) * rad * rr;
      y = yy * rr;
      z = Math.sin(th) * rad * rr;
    } else {
      // tilted ring
      const a = Math.random() * Math.PI * 2;
      const rr = r * (1.42 + Math.pow(Math.random(), 1.5) * 0.55);
      const rx = Math.cos(a) * rr;
      const rz = Math.sin(a) * rr;
      const ry = (Math.random() - 0.5) * 0.04 * r;
      const tilt = 0.42;
      x = rx;
      y = ry * Math.cos(tilt) - rz * Math.sin(tilt);
      z = ry * Math.sin(tilt) + rz * Math.cos(tilt);
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function galaxy(count: number, radius: number): Float32Array {
  const out = new Float32Array(count * 3);
  const arms = 3;
  for (let i = 0; i < count; i++) {
    const rad = Math.pow(Math.random(), 1.7) * radius;
    const branch = ((i % arms) / arms) * Math.PI * 2;
    const spin = rad * (2.4 / radius) * 1.6;
    const rnd = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? -1 : 1) * 0.32 * radius;
    out[i * 3] = Math.cos(branch + spin) * rad + rnd();
    out[i * 3 + 1] = rnd() * 0.35;
    out[i * 3 + 2] = Math.sin(branch + spin) * rad + rnd();
  }
  return out;
}

function helix(count: number, height: number, r: number): Float32Array {
  const out = new Float32Array(count * 3);
  const turns = 3.2;
  const rungs = 30;
  for (let i = 0; i < count; i++) {
    let x: number, y: number, z: number;
    if (i < count * 0.78) {
      const strand = i % 2;
      const t = Math.random();
      const a = t * turns * Math.PI * 2 + strand * Math.PI;
      const j = 0.06 * r;
      x = Math.cos(a) * r + (Math.random() - 0.5) * j;
      y = (t - 0.5) * height;
      z = Math.sin(a) * r + (Math.random() - 0.5) * j;
    } else {
      const t = (Math.floor(Math.random() * rungs) + 0.5) / rungs;
      const a = t * turns * Math.PI * 2;
      const u = Math.random() * 2 - 1;
      x = Math.cos(a) * r * u;
      y = (t - 0.5) * height;
      z = Math.sin(a) * r * u;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function portal(count: number, R: number): Float32Array {
  const out = new Float32Array(count * 3);
  const tube = R * 0.07;
  for (let i = 0; i < count; i++) {
    const u = Math.random() * Math.PI * 2;
    let x: number, y: number, z: number;
    if (i < count * 0.8) {
      const v = Math.random() * Math.PI * 2;
      const tr = tube * Math.sqrt(Math.random());
      x = (R + tr * Math.cos(v)) * Math.cos(u);
      y = (R + tr * Math.cos(v)) * Math.sin(u);
      z = tr * Math.sin(v);
    } else {
      const rr = R * (1.12 + Math.pow(Math.random(), 2) * 0.7);
      x = Math.cos(u) * rr;
      y = Math.sin(u) * rr;
      z = (Math.random() - 0.5) * 0.4;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Shift a shape vertically in place (world units). */
function lift(points: Float32Array, dy: number): Float32Array {
  for (let i = 1; i < points.length; i += 3) points[i] += dy;
  return points;
}

function scatter(count: number, spread: number): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = spread * (0.35 + Math.random() * 0.9);
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = Math.sin(a) * r * 0.7;
    out[i * 3 + 2] = -7 + Math.random() * 11;
  }
  return out;
}

function cssFontFamily(variable: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

// ---------------------------------------------------------------------------

export default function ParticleField({ onReady, onFail }: ParticleFieldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onFail });
  callbacks.current = { onReady, onFail };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    } catch {
      callbacks.current.onFail?.();
      return;
    }

    const isSmall = window.matchMedia('(max-width: 767px)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 4;
    const lowPower = isSmall || lowEnd;
    const COUNT = lowEnd ? 7000 : isSmall ? 12000 : 18000;
    const dpr = Math.min(window.devicePixelRatio || 1, lowEnd ? 1.5 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, CAM_Z);

    const visible = () => {
      const vh = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      return { vh, vw: vh * camera.aspect };
    };

    const geometry = new THREE.BufferGeometry();
    const rand = new Float32Array(COUNT);
    const scale = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      rand[i] = Math.random();
      scale[i] = Math.random() < 0.05 ? 1.9 + Math.random() * 1.2 : 0.55 + Math.random() * 0.8;
    }
    geometry.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scale, 1));

    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uIntro: { value: 0 },
      uSize: { value: lowPower ? 34 : 30 },
      uPixelRatio: { value: dpr },
      uOpacity: { value: 1 },
      uMouse: { value: new THREE.Vector2(999, 999) },
      uMouseStrength: { value: 0 },
      uMouseRadius: { value: 1.2 },
      uShockPos: { value: new THREE.Vector2(0, 0) },
      uShockT: { value: 99 },
      uColorA: { value: new THREE.Color('#FF5B23') },
      uColorB: { value: new THREE.Color('#8C6CFF') },
      uColorC: { value: new THREE.Color('#3DF5C8') },
      uSpan: { value: 4.5 },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    const displayFont = cssFontFamily('--font-archivo', 'Archivo, system-ui, sans-serif');
    const monoFont = cssFontFamily('--font-jetbrains', 'JetBrains Mono, monospace');

    let lastBuildWidth = 0;
    const buildShapes = () => {
      const { vw, vh } = visible();
      const portrait = vw < vh;
      const small = window.innerWidth < 768;
      uniforms.uMouseRadius.value = small ? 0.75 : Math.min(1.3, vw * 0.1);
      uniforms.uSpan.value = Math.min(4.5, vw * 0.42);

      // Fit the name inside the hero's empty slot so it never collides with the copy
      let nameWidth = Math.min(vw * (portrait ? 0.9 : 0.84), 12.5);
      let nameHeight = Infinity;
      let nameY = portrait ? vh * 0.2 : vh * 0.08;
      const slot = document.querySelector<HTMLElement>('[data-hero-slot]');
      if (slot) {
        const r = slot.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const pxToWorld = vh / window.innerHeight;
          const centerY = r.top + window.scrollY + r.height / 2;
          nameY = -(centerY / window.innerHeight - 0.5) * vh;
          nameWidth = Math.min(r.width * pxToWorld * 0.94, 12.5);
          nameHeight = r.height * pxToWorld * 0.78;
        }
      }
      const minSide = Math.min(vw, vh);
      const stageLift = portrait ? vh * 0.11 : 0;

      const shapes: Float32Array[] = [
        sampleText('AFROZ', COUNT, nameWidth, 900, displayFont, nameY, nameHeight, portrait ? 0.4 : 0.3),
        // On phones these play out in the interlude "stages", above the caption
        lift(planet(COUNT, minSide * (portrait ? 0.3 : 0.25)), stageLift),
        sampleText('</>', COUNT, Math.min(vw * (portrait ? 0.78 : 0.36), 5.2), 800, monoFont, stageLift, Infinity, portrait ? 0.6 : 0.3),
        lift(galaxy(COUNT, portrait ? vw * 0.56 : Math.max(vw, vh) * 0.42), stageLift),
        lift(helix(COUNT, vh * (portrait ? 0.56 : 1.05), Math.min(vw * (portrait ? 0.28 : 0.12), 1.15)), stageLift),
        portal(COUNT, minSide * (portrait ? 0.38 : 0.34)),
      ];

      geometry.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
      for (let s = 1; s < SHAPE_COUNT; s++) {
        geometry.setAttribute(`aS${s}`, new THREE.BufferAttribute(shapes[s], 3));
      }
      geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatter(COUNT, Math.max(vw, vh) * 0.9), 3));
      lastBuildWidth = window.innerWidth;
    };

    const clock = new THREE.Clock();
    let raf = 0;

    // Pointer tracking (canvas itself never blocks clicks)
    const targetMouse = new THREE.Vector2(999, 999);
    const ndc = new THREE.Vector2(0, 0);
    let targetStrength = 0;
    let shockStart = -99;
    const toWorld = (clientX: number, clientY: number, outVec: THREE.Vector2) => {
      const { vw, vh } = visible();
      outVec.set((clientX / window.innerWidth - 0.5) * vw, -(clientY / window.innerHeight - 0.5) * vh);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      toWorld(e.clientX, e.clientY, targetMouse);
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      targetStrength = 1;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      onPointerMove(e);
      toWorld(e.clientX, e.clientY, uniforms.uShockPos.value);
      shockStart = clock.getElapsedTime();
    };
    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerType === 'pen') targetStrength = 0;
    };
    const onLeave = () => {
      targetStrength = 0;
    };
    // Touch events keep firing while the page scrolls (pointer events get cancelled),
    // so the particles follow the finger all the way down the page.
    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      toWorld(touch.clientX, touch.clientY, targetMouse);
      toWorld(touch.clientX, touch.clientY, uniforms.uShockPos.value);
      shockStart = clock.getElapsedTime();
      targetStrength = 1;
    };
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      toWorld(touch.clientX, touch.clientY, targetMouse);
      targetStrength = 1;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) targetStrength = 0;
    };

    let resizeTimer = 0;
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      window.clearTimeout(resizeTimer);
      if (Math.abs(window.innerWidth - lastBuildWidth) > 40) {
        resizeTimer = window.setTimeout(buildShapes, 220);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      callbacks.current.onFail?.();
    };

    const mouse = uniforms.uMouse.value;
    let first = true;
    let rotX = 0;
    let rotY = 0;

    const tick = () => {
      const t = clock.getElapsedTime();
      uniforms.uTime.value = t;
      uniforms.uMorph.value = field.morph;
      uniforms.uIntro.value = field.intro;
      uniforms.uOpacity.value = field.opacity;
      uniforms.uShockT.value = t - shockStart;

      if (mouse.x > 900) mouse.copy(targetMouse);
      else mouse.lerp(targetMouse, 0.14);
      uniforms.uMouseStrength.value += (targetStrength - uniforms.uMouseStrength.value) * 0.07;

      const { vw } = visible();
      const desktop = window.innerWidth >= 1024;
      const targetX = desktop ? field.offsetX * vw : 0;
      points.position.x += (targetX - points.position.x) * 0.08;

      let goalY: number;
      let goalX: number;
      if (coarse) {
        // No cursor on phones: tilt with the gyroscope, plus a slow sway so the depth always reads
        const sway = tilt.active ? 0.45 : 1;
        goalY = tilt.x * 0.3 + Math.sin(t * 0.38) * 0.22 * sway;
        goalX = tilt.y * 0.2 + Math.sin(t * 0.29 + 1) * 0.1 * sway;
      } else {
        goalY = ndc.x * 0.12;
        goalX = -ndc.y * 0.08;
      }
      rotY += (goalY - rotY) * 0.06;
      rotX += (goalX - rotX) * 0.06;
      points.rotation.set(rotX, rotY, 0);

      renderer.render(scene, camera);

      if (first) {
        first = false;
        callbacks.current.onReady?.();
      }
      raf = requestAnimationFrame(tick);
    };

    let disposed = false;
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    Promise.all([
      fontsReady,
      document.fonts?.load(`900 120px ${displayFont}`).catch(() => null),
      document.fonts?.load(`800 120px ${monoFont}`).catch(() => null),
    ]).then(() => {
      if (disposed) return;
      buildShapes();
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('pointerup', onPointerEnd, { passive: true });
      window.addEventListener('pointercancel', onPointerEnd, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      window.addEventListener('touchend', onTouchEnd, { passive: true });
      window.addEventListener('touchcancel', onTouchEnd, { passive: true });
      window.addEventListener('resize', onResize);
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      raf = requestAnimationFrame(tick);
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
