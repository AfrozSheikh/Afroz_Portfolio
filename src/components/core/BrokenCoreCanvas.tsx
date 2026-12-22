'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StaticCoreFallback } from './StaticCoreFallback';

function BrokenCoreMesh({ repairing }: { repairing: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const topRef = useRef<THREE.Mesh>(null);
  const midRef = useRef<THREE.Mesh>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const botRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<THREE.Points>(null);

  const progress = useRef(0);

  const shards = useMemo(() => {
    const count = 90;
    const base = new Float32Array(count * 3);
    const scattered = new Float32Array(count * 3);
    const out = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.4 + Math.random() * 1.8;
      const y = (Math.random() - 0.5) * 2.8;
      scattered[i * 3] = Math.cos(a) * r;
      scattered[i * 3 + 1] = y;
      scattered[i * 3 + 2] = Math.sin(a) * r;
      base[i * 3] = Math.cos(a) * 0.9;
      base[i * 3 + 1] = y * 0.35;
      base[i * 3 + 2] = Math.sin(a) * 0.9;
      out[i * 3] = scattered[i * 3];
      out[i * 3 + 1] = scattered[i * 3 + 1];
      out[i * 3 + 2] = scattered[i * 3 + 2];
    }
    return { base, scattered, out, count };
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    progress.current = THREE.MathUtils.lerp(
      progress.current,
      repairing ? 1 : 0,
      1 - Math.exp(-(repairing ? 5.5 : 3) * dt)
    );
    const p = progress.current;
    const inv = 1 - p;

    if (groupRef.current) {
      groupRef.current.rotation.y = t * (0.2 + p * 0.8);
    }
    if (topRef.current) {
      topRef.current.position.set(inv * -0.55, 0.72 + inv * 0.45, inv * 0.12);
      topRef.current.rotation.set(inv * 0.28, 0, inv * -0.34);
    }
    if (midRef.current) {
      midRef.current.position.set(inv * 0.62, inv * 0.08, inv * -0.3);
      midRef.current.rotation.set(inv * -0.22, t * 0.35, inv * 0.42);
    }
    if (botRef.current) {
      botRef.current.position.set(inv * -0.38, -0.72 - inv * 0.48, inv * -0.2);
      botRef.current.rotation.set(inv * -0.3, 0, inv * 0.24);
    }
    if (crystalRef.current) {
      const flicker = repairing ? 1 : 0.75 + Math.sin(t * 14) * 0.25;
      crystalRef.current.scale.setScalar(0.95 + Math.sin(t * 3) * 0.06);
      const mat = crystalRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = flicker * 1.9;
      mat.color.lerp(new THREE.Color(repairing ? '#C6FF3D' : '#FF6A2B'), 0.12);
      mat.emissive.lerp(new THREE.Color(repairing ? '#C6FF3D' : '#FF6A2B'), 0.12);
    }

    if (shardsRef.current) {
      const attr = shardsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < shards.count * 3; i++) {
        arr[i] = THREE.MathUtils.lerp(shards.scattered[i], shards.base[i], p);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={topRef}>
        <cylinderGeometry args={[1.15, 1.25, 0.22, 8]} />
        <meshStandardMaterial color="#171B22" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh ref={midRef}>
        <torusGeometry args={[1.28, 0.08, 10, 24]} />
        <meshStandardMaterial
          color="#2A303B"
          metalness={0.85}
          roughness={0.22}
          emissive="#FF6A2B"
          emissiveIntensity={0.25}
        />
      </mesh>
      <mesh ref={crystalRef}>
        <icosahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial
          color="#FF6A2B"
          emissive="#FF6A2B"
          emissiveIntensity={1.8}
          roughness={0.18}
        />
      </mesh>
      <mesh ref={botRef}>
        <cylinderGeometry args={[1.2, 1.4, 0.26, 8]} />
        <meshStandardMaterial color="#111318" metalness={0.75} roughness={0.35} />
      </mesh>
      <points ref={shardsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[shards.out, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color={repairing ? '#C6FF3D' : '#FF6A2B'}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export default function BrokenCoreCanvas({ repairing }: { repairing: boolean }) {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      setSupported(!!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))));
    } catch {
      setSupported(false);
    }
  }, []);

  if (!supported) {
    return <StaticCoreFallback broken={!repairing} className="max-w-[300px]" />;
  }

  return (
    <div className="h-[300px] w-full max-w-[440px] sm:h-[360px]" aria-hidden="true">
      <Canvas camera={{ position: [0, 0.2, 5.4], fov: 40 }} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 4]} intensity={1.7} color="#F2F0E9" />
        <directionalLight position={[-4, -3, 2]} intensity={1.0} color="#FF6A2B" />
        <BrokenCoreMesh repairing={repairing} />
      </Canvas>
    </div>
  );
}
