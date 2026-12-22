'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { content } from '@/data/content';
import { coreState } from '@/lib/scene-state';

interface MachineCoreProps {
  lowPower: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}

const DAMP = (current: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));

const CARTRIDGE_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
const IRIS_BLADES = 6;
const FIN_COUNT = 8;
const GUIDE_ROD_ANGLES = [0, Math.PI / 3, (Math.PI * 2) / 3, Math.PI, (Math.PI * 4) / 3, (Math.PI * 5) / 3];

export function MachineCore({ lowPower, reducedMotion, onReady }: MachineCoreProps) {
  const { gl } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);

  // 6 stacked layer refs
  const topCapRef = useRef<THREE.Group>(null);
  const irisLayerRef = useRef<THREE.Group>(null);
  const logicLayerRef = useRef<THREE.Group>(null);
  const reactorLayerRef = useRef<THREE.Group>(null);
  const cartridgeLayerRef = useRef<THREE.Group>(null);
  const baseLayerRef = useRef<THREE.Group>(null);

  // Sub-element refs
  const irisBladeRefs = useRef<(THREE.Group | null)[]>([]);
  const orbitRingRef = useRef<THREE.Group>(null);
  const skillNodeRefs = useRef<(THREE.Group | null)[]>([]);
  const reactorCrystalRef = useRef<THREE.Mesh>(null);
  const gimbalARef = useRef<THREE.Mesh>(null);
  const gimbalBRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const cartridgeRefs = useRef<(THREE.Group | null)[]>([]);
  const rodGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Interactive rotation & explosion state
  const manualRot = useRef({ x: 0.24, y: 0.48 });
  const dragVel = useRef({ x: 0, y: 0 });
  const smoothScroll = useRef({
    assembly: 1,
    shellOpen: 0,
    orbitSpread: 0,
    cartridgeSlide: 0,
    stackSpread: 0,
    offsetX: 0,
    offsetY: 0,
    scale: 1,
  });

  const lastBurstNonce = useRef(coreState.burstNonce);
  const burstPhase = useRef(0); // 0 = calm, >0..1 = exploding outward, 1..2 = magnetically reforming
  const elapsedRef = useRef(0);

  // Particle system data (adaptive count for weak/mobile devices)
  const particleCount = lowPower ? 130 : 380;
  const particleData = useMemo(() => {
    const base = new Float32Array(particleCount * 3);
    const dir = new Float32Array(particleCount * 3);
    const current = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const cAccent = new THREE.Color('#C6FF3D');
    const cOrange = new THREE.Color('#FF6A2B');
    const cInk = new THREE.Color('#F2F0E9');
    const cCyan = new THREE.Color('#4DE1FF');

    for (let i = 0; i < particleCount; i++) {
      const r = 1.65 + Math.random() * 2.6;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 3.8;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;

      current[i * 3] = x;
      current[i * 3 + 1] = y;
      current[i * 3 + 2] = z;

      const dLen = Math.hypot(x, y, z) || 1;
      const speed = 2.6 + Math.random() * 3.4;
      dir[i * 3] = (x / dLen) * speed;
      dir[i * 3 + 1] = (y / dLen) * speed + (Math.random() - 0.5) * 1.4;
      dir[i * 3 + 2] = (z / dLen) * speed;

      const roll = Math.random();
      const chosen =
        roll < 0.36 ? cAccent : roll < 0.62 ? cInk : roll < 0.84 ? cOrange : cCyan;
      colors[i * 3] = chosen.r;
      colors[i * 3 + 1] = chosen.g;
      colors[i * 3 + 2] = chosen.b;
    }

    return { base, dir, current, colors };
  }, [particleCount]);

  // Shared materials (properly disposed on unmount)
  const materials = useMemo(() => {
    const alloy = new THREE.MeshStandardMaterial({
      color: '#171B22',
      metalness: 0.78,
      roughness: 0.28,
    });
    const chassis = new THREE.MeshStandardMaterial({
      color: '#0E1117',
      metalness: 0.65,
      roughness: 0.42,
    });
    const brushed = new THREE.MeshStandardMaterial({
      color: '#2A303B',
      metalness: 0.88,
      roughness: 0.22,
    });
    const limeEmissive = new THREE.MeshStandardMaterial({
      color: '#C6FF3D',
      emissive: '#C6FF3D',
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.1,
    });
    const orangeEmissive = new THREE.MeshStandardMaterial({
      color: '#FF6A2B',
      emissive: '#FF6A2B',
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.15,
    });
    const cyanEmissive = new THREE.MeshStandardMaterial({
      color: '#4DE1FF',
      emissive: '#4DE1FF',
      emissiveIntensity: 1.15,
      roughness: 0.25,
      metalness: 0.1,
    });
    const crystal = new THREE.MeshPhysicalMaterial({
      color: '#C6FF3D',
      emissive: '#C6FF3D',
      emissiveIntensity: 1.65,
      roughness: 0.12,
      metalness: 0.2,
      clearcoat: 1,
      transparent: true,
      opacity: 0.94,
    });
    const wireCage = new THREE.MeshBasicMaterial({
      color: '#F2F0E9',
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const guideRod = new THREE.MeshBasicMaterial({
      color: '#C6FF3D',
      transparent: true,
      opacity: 0.22,
    });
    const copperTrace = new THREE.MeshStandardMaterial({
      color: '#FF6A2B',
      emissive: '#FF6A2B',
      emissiveIntensity: 0.45,
      metalness: 0.72,
      roughness: 0.3,
    });
    const inkRim = new THREE.MeshStandardMaterial({
      color: '#D8D5CD',
      metalness: 0.5,
      roughness: 0.35,
    });
    const glassShell = new THREE.MeshPhysicalMaterial({
      color: '#19202B',
      roughness: 0.18,
      metalness: 0.15,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const cartridgeAccents = content.projects.map(
      (p) =>
        new THREE.MeshStandardMaterial({
          color: p.accent,
          emissive: p.accent,
          emissiveIntensity: 1.25,
          roughness: 0.2,
          metalness: 0.1,
        })
    );

    return {
      alloy,
      chassis,
      brushed,
      limeEmissive,
      orangeEmissive,
      cyanEmissive,
      crystal,
      wireCage,
      guideRod,
      copperTrace,
      inkRim,
      glassShell,
      cartridgeAccents,
    };
  }, []);

  useEffect(() => {
    // Signal parent once scene mounted & shaders ready
    const frameId = requestAnimationFrame(() => onReady?.());

    // Drag-spin listener injected through global custom events from the interactive stage
    const handleSpinDelta = (e: Event) => {
      const { dx, dy } = (e as CustomEvent<{ dx: number; dy: number }>).detail;
      dragVel.current.y = dx * 0.0085;
      dragVel.current.x = dy * 0.0055;
      manualRot.current.y += dx * 0.007;
      manualRot.current.x = THREE.MathUtils.clamp(
        manualRot.current.x + dy * 0.004,
        -0.55,
        0.72
      );
    };
    window.addEventListener('core:drag', handleSpinDelta);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('core:drag', handleSpinDelta);
      Object.values(materials).forEach((m) => {
        if (Array.isArray(m)) m.forEach((sub) => sub.dispose());
        else m.dispose();
      });
      void gl;
    };
  }, [gl, materials, onReady]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    // Trigger 5-tap Easter egg burst
    if (coreState.burstNonce !== lastBurstNonce.current) {
      lastBurstNonce.current = coreState.burstNonce;
      burstPhase.current = 0.001;
    }

    if (burstPhase.current > 0) {
      burstPhase.current += dt * (reducedMotion ? 1.8 : 0.72);
      if (burstPhase.current >= 2.0) burstPhase.current = 0;
    }

    // Envelope for explosion scatter: ramps sharply 0->1, holds briefly, pulls back 1->0
    let burstAmt = 0;
    if (burstPhase.current > 0) {
      if (burstPhase.current < 0.65) {
        const u = burstPhase.current / 0.65;
        burstAmt = 1 - Math.pow(1 - u, 3);
      } else if (burstPhase.current < 0.92) {
        burstAmt = 1;
      } else {
        const u = (burstPhase.current - 0.92) / 1.08;
        burstAmt = Math.pow(1 - u, 2.4);
      }
    }

    // Smooth core scroll targets
    const s = smoothScroll.current;
    const dampSpeed = reducedMotion ? 14 : 6.2;
    s.assembly = DAMP(s.assembly, coreState.assembly, 9, dt);
    s.shellOpen = DAMP(s.shellOpen, coreState.shellOpen, dampSpeed, dt);
    s.orbitSpread = DAMP(s.orbitSpread, coreState.orbitSpread, dampSpeed, dt);
    s.cartridgeSlide = DAMP(s.cartridgeSlide, coreState.cartridgeSlide, dampSpeed, dt);
    s.stackSpread = DAMP(s.stackSpread, coreState.stackSpread, dampSpeed, dt);
    s.offsetX = DAMP(s.offsetX, coreState.coreOffsetX, 5.2, dt);
    s.offsetY = DAMP(s.offsetY, coreState.coreOffsetY, 5.2, dt);
    s.scale = DAMP(s.scale, coreState.coreScale, 5.2, dt);

    // Decay tap micro-bounce
    coreState.tapImpulse = DAMP(coreState.tapImpulse, 0, 10, dt);
    const bounceScale = 1 + coreState.tapImpulse * 0.055;

    // Root placement + gentle floating motion
    if (rootRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.09;
      rootRef.current.position.set(s.offsetX, s.offsetY + floatY, 0);
      rootRef.current.scale.setScalar(s.scale * bounceScale);
    }

    // Spin inertia + pointer parallax + slow ambient yaw
    if (spinGroupRef.current) {
      dragVel.current.y = DAMP(dragVel.current.y, 0, 4.5, dt);
      dragVel.current.x = DAMP(dragVel.current.x, 0, 4.5, dt);
      manualRot.current.y += dragVel.current.y;
      manualRot.current.x = THREE.MathUtils.clamp(
        manualRot.current.x + dragVel.current.x,
        -0.55,
        0.72
      );
      if (!reducedMotion) {
        manualRot.current.y += dt * (0.16 + burstAmt * 1.4);
      }
      const parallaxY = reducedMotion ? 0 : coreState.pointerX * 0.22;
      const parallaxX = reducedMotion ? 0 : -coreState.pointerY * 0.14;
      spinGroupRef.current.rotation.y = DAMP(
        spinGroupRef.current.rotation.y,
        manualRot.current.y + parallaxY,
        6,
        dt
      );
      spinGroupRef.current.rotation.x = DAMP(
        spinGroupRef.current.rotation.x,
        manualRot.current.x + parallaxX,
        6,
        dt
      );
    }

    // Explode math: combine loader fly-in, scroll disassembly, and Easter-egg burst
    const loaderScatter = Math.pow(1 - s.assembly, 2.2);
    const baseGap =
      0.04 +
      s.shellOpen * 0.26 +
      s.orbitSpread * 0.34 +
      s.cartridgeSlide * 0.42 +
      s.stackSpread * 0.48 +
      loaderScatter * 1.9 +
      burstAmt * 1.55;

    // 6 Layer vertical offsets (top -> bottom)
    if (topCapRef.current) {
      topCapRef.current.position.y = 0.88 + baseGap * 2.15 + s.shellOpen * 0.38;
      topCapRef.current.rotation.y = s.shellOpen * 0.35 + loaderScatter * 1.6 + burstAmt * 1.8;
      topCapRef.current.position.x = Math.sin(burstAmt * Math.PI) * 0.55;
      topCapRef.current.rotation.z = burstAmt * 0.32;
    }

    if (irisLayerRef.current) {
      irisLayerRef.current.position.y = 0.46 + baseGap * 1.25;
      irisLayerRef.current.rotation.y = -s.shellOpen * 0.45 - loaderScatter * 1.2 - burstAmt * 1.4;
      irisLayerRef.current.position.z = Math.sin(burstAmt * Math.PI) * -0.45;
    }

    // Articulated iris blades open radially during About & disassembly
    const bladeOpen = THREE.MathUtils.clamp(s.shellOpen * 0.95 + s.orbitSpread * 0.35 + burstAmt * 0.7, 0, 1.35);
    irisBladeRefs.current.forEach((blade, idx) => {
      if (!blade) return;
      const angle = (idx / IRIS_BLADES) * Math.PI * 2;
      const dist = 0.72 + bladeOpen * 0.58;
      blade.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);
      blade.rotation.set(0, -angle, -bladeOpen * 0.45);
    });

    if (logicLayerRef.current) {
      logicLayerRef.current.position.y = 0.08 + baseGap * 0.45;
      logicLayerRef.current.rotation.y =
        (reducedMotion ? 0 : t * 0.22) + s.orbitSpread * 0.9 + burstAmt * 1.9;
      logicLayerRef.current.position.x = -Math.sin(burstAmt * Math.PI) * 0.6;
    }

    // Skill orbital satellite nodes
    if (orbitRingRef.current) {
      const orbitRadiusScale = 1 + s.orbitSpread * 0.42 + s.shellOpen * 0.14 + burstAmt * 0.75;
      orbitRingRef.current.scale.setScalar(orbitRadiusScale);
      if (!reducedMotion) {
        orbitRingRef.current.rotation.y = t * (0.45 + s.orbitSpread * 0.38);
      }
    }

    const activeCat = coreState.activeSkillCategory;
    const catIds: Array<'frontend' | 'backend' | 'tools'> = ['frontend', 'backend', 'tools'];
    skillNodeRefs.current.forEach((node, idx) => {
      if (!node) return;
      const isFocused = activeCat === 'all' || activeCat === catIds[idx];
      const targetScale = isFocused ? (activeCat === 'all' ? 1 : 1.48) : 0.68;
      const next = DAMP(node.scale.x, targetScale, 8, dt);
      node.scale.setScalar(next);
      node.position.y = reducedMotion ? 0 : Math.sin(t * 2 + idx * 2.1) * 0.08;
    });

    if (reactorLayerRef.current) {
      reactorLayerRef.current.position.y = 0 + burstAmt * 0.18;
    }

    if (reactorCrystalRef.current) {
      if (!reducedMotion) {
        reactorCrystalRef.current.rotation.y = -t * 0.62;
        reactorCrystalRef.current.rotation.x = t * 0.34;
      }
      const pulse = reducedMotion
        ? 1
        : 1 + Math.sin(t * 2.4) * 0.06 + s.shellOpen * 0.12 + burstAmt * 0.35;
      reactorCrystalRef.current.scale.setScalar(pulse);
    }

    if (gimbalARef.current && !reducedMotion) {
      gimbalARef.current.rotation.x = t * 0.72;
      gimbalARef.current.rotation.z = t * 0.28;
    }
    if (gimbalBRef.current && !reducedMotion) {
      gimbalBRef.current.rotation.y = -t * 0.88;
      gimbalBRef.current.rotation.x = Math.PI * 0.35 + t * 0.22;
    }

    if (coreLightRef.current) {
      const targetIntensity =
        2.6 + s.shellOpen * 2.4 + s.cartridgeSlide * 1.4 + burstAmt * 5.2 + Math.sin(t * 2.6) * 0.4;
      coreLightRef.current.intensity = targetIntensity;
      const wantOrange = burstAmt > 0.25 || coreState.activeProjectIndex === 1 || activeCat === 'backend';
      const wantCyan = coreState.activeProjectIndex === 2 || activeCat === 'tools';
      const targetColor = wantOrange ? '#FF6A2B' : wantCyan ? '#4DE1FF' : '#C6FF3D';
      coreLightRef.current.color.lerp(new THREE.Color(targetColor), 1 - Math.exp(-6 * dt));
    }

    // Layer 4: Project Cartridge Bay — cartridges slide radially outward
    if (cartridgeLayerRef.current) {
      cartridgeLayerRef.current.position.y = -0.46 - baseGap * 0.82;
      cartridgeLayerRef.current.rotation.y = -s.cartridgeSlide * 0.25 - burstAmt * 1.1;
    }

    const highlighted = coreState.highlightedProjectSlugs;
    const activeProjIdx = coreState.activeProjectIndex;
    cartridgeRefs.current.forEach((cart, idx) => {
      if (!cart) return;
      const proj = content.projects[idx];
      if (!proj) return;
      const isHighlighted =
        activeProjIdx === idx ||
        (highlighted.length > 0 && highlighted.includes(proj.slug));
      const slide =
        s.cartridgeSlide * 0.86 +
        (isHighlighted ? 0.56 : 0) +
        loaderScatter * 1.4 +
        burstAmt * 1.3;
      const angle = CARTRIDGE_ANGLES[idx];
      cart.position.set(
        Math.cos(angle) * (1.02 + slide),
        isHighlighted ? 0.14 : 0,
        Math.sin(angle) * (1.02 + slide)
      );
      cart.rotation.set(0, -angle, 0);

      const mat = materials.cartridgeAccents[idx];
      if (mat) {
        const targetGlow =
          activeProjIdx === idx
            ? 2.8
            : isHighlighted
              ? 2.2
              : highlighted.length > 0
                ? 0.35
                : 1.15;
        mat.emissiveIntensity = DAMP(mat.emissiveIntensity, targetGlow, 8, dt);
      }
    });

    // Layer 5: Base pedestal
    if (baseLayerRef.current) {
      baseLayerRef.current.position.y = -0.92 - baseGap * 1.78;
      baseLayerRef.current.rotation.y = loaderScatter * 1.1 - burstAmt * 0.9;
      baseLayerRef.current.rotation.z = -burstAmt * 0.25;
    }

    // Guide rods stretch dynamically to visually tie exploded layers together
    if (rodGroupRef.current) {
      const rodHeight = Math.max(1.2, 1.8 + baseGap * 3.8);
      rodGroupRef.current.scale.set(1, rodHeight / 2.2, 1);
      rodGroupRef.current.position.y = (baseGap * 0.18);
      materials.guideRod.opacity = THREE.MathUtils.clamp(
        0.06 + (s.shellOpen + s.orbitSpread + s.cartridgeSlide + s.stackSpread) * 0.11 - burstAmt * 0.2,
        0,
        0.34
      );
    }

    // Ambient / Explosion particles
    if (particlesRef.current) {
      const posAttr = particlesRef.current.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const { base, dir } = particleData;

      for (let i = 0; i < particleCount; i++) {
        const ix = i * 3;
        const iy = ix + 1;
        const iz = ix + 2;
        const drift = reducedMotion ? 0 : Math.sin(t * 0.7 + i * 0.37) * 0.08;
        const spread = burstAmt * 1.75 + loaderScatter * 0.9;
        arr[ix] = base[ix] + dir[ix] * spread;
        arr[iy] = base[iy] + dir[iy] * spread + drift;
        arr[iz] = base[iz] + dir[iz] * spread;
      }
      posAttr.needsUpdate = true;
      if (!reducedMotion) {
        particlesRef.current.rotation.y = t * 0.045 + burstAmt * 0.45;
      }
    }
  });

  return (
    <group ref={rootRef} name="machine-core-root">
      <group ref={spinGroupRef} name="machine-core-spin">
        {/* Vertical blueprint alignment guide rods */}
        <group ref={rodGroupRef}>
          {GUIDE_ROD_ANGLES.map((angle, i) => (
            <mesh
              key={i}
              position={[Math.cos(angle) * 1.18, 0, Math.sin(angle) * 1.18]}
              material={materials.guideRod}
            >
              <cylinderGeometry args={[0.008, 0.008, 2.2, 6]} />
            </mesh>
          ))}
        </group>

        {/* LAYER 1: Top Outer Shroud */}
        <group ref={topCapRef} position={[0, 0.9, 0]}>
          {/* Outer machined octagonal flange */}
          <mesh material={materials.alloy}>
            <cylinderGeometry args={[1.38, 1.48, 0.22, 8]} />
          </mesh>
          {/* Upper stepped bevel ring */}
          <mesh position={[0, 0.14, 0]} material={materials.chassis}>
            <cylinderGeometry args={[0.98, 1.18, 0.12, 8]} />
          </mesh>
          {/* Glowing electric lime telemetry collar */}
          <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.limeEmissive}>
            <torusGeometry args={[0.88, 0.024, 12, 48]} />
          </mesh>
          {/* Central optical dome window */}
          <mesh position={[0, 0.18, 0]} material={materials.glassShell}>
            <cylinderGeometry args={[0.78, 0.78, 0.16, 24]} />
          </mesh>
          {/* 8 radial cooling fins & hex bolts */}
          {Array.from({ length: FIN_COUNT }).map((_, i) => {
            const angle = (i / FIN_COUNT) * Math.PI * 2;
            return (
              <group key={i} rotation={[0, angle, 0]}>
                <mesh position={[1.28, 0.12, 0]} material={materials.brushed}>
                  <boxGeometry args={[0.32, 0.08, 0.09]} />
                </mesh>
                <mesh position={[1.05, 0.21, 0]} material={materials.inkRim}>
                  <cylinderGeometry args={[0.036, 0.036, 0.05, 6]} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* LAYER 2: Articulated Iris Aperture */}
        <group ref={irisLayerRef} position={[0, 0.46, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushed}>
            <torusGeometry args={[1.26, 0.065, 10, 32]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.limeEmissive}>
            <torusGeometry args={[1.19, 0.012, 8, 48]} />
          </mesh>
          {Array.from({ length: IRIS_BLADES }).map((_, i) => (
            <group
              key={i}
              ref={(el) => {
                irisBladeRefs.current[i] = el;
              }}
            >
              <mesh material={materials.chassis}>
                <boxGeometry args={[0.56, 0.1, 0.34]} />
              </mesh>
              <mesh position={[-0.26, 0.055, 0]} material={materials.inkRim}>
                <boxGeometry args={[0.06, 0.02, 0.24]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* LAYER 3: Logic Bus & Orbiting Skill Satellites */}
        <group ref={logicLayerRef} position={[0, 0.08, 0]}>
          {/* Main PCB slotted ring */}
          <mesh material={materials.alloy}>
            <cylinderGeometry args={[1.52, 1.52, 0.08, 24, 1, false]} />
          </mesh>
          {/* Recessed inner ring */}
          <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.copperTrace}>
            <torusGeometry args={[1.38, 0.018, 8, 48]} />
          </mesh>
          <mesh position={[0, -0.045, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.limeEmissive}>
            <torusGeometry args={[1.12, 0.014, 8, 48]} />
          </mesh>
          {/* Orbiting skill cluster ring */}
          <group ref={orbitRingRef}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.wireCage}>
              <torusGeometry args={[1.92, 0.008, 8, 64]} />
            </mesh>
            {(['frontend', 'backend', 'tools'] as const).map((cat, idx) => {
              const angle = (idx / 3) * Math.PI * 2;
              const mat =
                idx === 0
                  ? materials.limeEmissive
                  : idx === 1
                    ? materials.orangeEmissive
                    : materials.cyanEmissive;
              return (
                <group
                  key={cat}
                  position={[Math.cos(angle) * 1.92, 0, Math.sin(angle) * 1.92]}
                  ref={(el) => {
                    skillNodeRefs.current[idx] = el;
                  }}
                >
                  <mesh material={materials.alloy}>
                    <octahedronGeometry args={[0.17, 0]} />
                  </mesh>
                  <mesh rotation={[Math.PI / 2, 0, 0]} material={mat}>
                    <torusGeometry args={[0.23, 0.018, 8, 24]} />
                  </mesh>
                  <mesh material={mat}>
                    <sphereGeometry args={[0.065, 12, 12]} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </group>

        {/* LAYER 4: Glowing Reactor Core Heart */}
        <group ref={reactorLayerRef} position={[0, 0, 0]}>
          <pointLight
            ref={coreLightRef}
            color="#C6FF3D"
            intensity={3.2}
            distance={8.5}
            decay={2}
          />
          <mesh ref={reactorCrystalRef} material={materials.crystal}>
            <icosahedronGeometry args={[0.48, 0]} />
          </mesh>
          {/* Wireframe containment cage */}
          <mesh material={materials.wireCage}>
            <icosahedronGeometry args={[0.68, 1]} />
          </mesh>
          {/* Counter-rotating gyroscopic gimbal rings */}
          <mesh ref={gimbalARef} material={materials.inkRim}>
            <torusGeometry args={[0.84, 0.022, 10, 48]} />
          </mesh>
          <mesh ref={gimbalBRef} material={materials.copperTrace}>
            <torusGeometry args={[0.96, 0.018, 10, 48]} />
          </mesh>
        </group>

        {/* LAYER 5: Detachable Project Cartridge Bay */}
        <group ref={cartridgeLayerRef} position={[0, -0.46, 0]}>
          {/* Bay hub */}
          <mesh material={materials.chassis}>
            <cylinderGeometry args={[1.1, 1.18, 0.16, 12]} />
          </mesh>
          {content.projects.map((project, idx) => (
            <group
              key={project.slug}
              ref={(el) => {
                cartridgeRefs.current[idx] = el;
              }}
            >
              {/* Cartridge body */}
              <mesh material={materials.alloy}>
                <boxGeometry args={[0.92, 0.2, 0.44]} />
              </mesh>
              {/* Upper chamfer detail */}
              <mesh position={[0.04, 0.115, 0]} material={materials.brushed}>
                <boxGeometry args={[0.68, 0.04, 0.34]} />
              </mesh>
              {/* Project-specific glowing accent bar */}
              <mesh position={[0.44, 0.02, 0]} material={materials.cartridgeAccents[idx]}>
                <boxGeometry args={[0.07, 0.12, 0.34]} />
              </mesh>
              {/* Side LED strips */}
              <mesh position={[0.1, 0.02, 0.228]} material={materials.cartridgeAccents[idx]}>
                <boxGeometry args={[0.48, 0.03, 0.015]} />
              </mesh>
              <mesh position={[0.1, 0.02, -0.228]} material={materials.cartridgeAccents[idx]}>
                <boxGeometry args={[0.48, 0.03, 0.015]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* LAYER 6: Grounding Pedestal Base */}
        <group ref={baseLayerRef} position={[0, -0.92, 0]}>
          <mesh material={materials.alloy}>
            <cylinderGeometry args={[1.42, 1.62, 0.26, 8]} />
          </mesh>
          <mesh position={[0, -0.15, 0]} material={materials.chassis}>
            <cylinderGeometry args={[1.56, 1.72, 0.1, 8]} />
          </mesh>
          <mesh
            position={[0, -0.19, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.orangeEmissive}
          >
            <torusGeometry args={[1.38, 0.02, 10, 48]} />
          </mesh>
          {/* Under-glow registration ring */}
          <mesh
            position={[0, -0.22, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.limeEmissive}
          >
            <torusGeometry args={[0.92, 0.014, 8, 48]} />
          </mesh>
          {/* Stabilizer feet */}
          {Array.from({ length: 4 }).map((_, i) => {
            const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * 1.48, -0.05, Math.sin(angle) * 1.48]}
                rotation={[0, -angle, 0]}
                material={materials.brushed}
              >
                <boxGeometry args={[0.38, 0.18, 0.22]} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Ambient & Easter-Egg Particle Cloud */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particleData.current, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[particleData.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={lowPower ? 0.052 : 0.045}
          vertexColors
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
