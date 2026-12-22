'use client';

import React, { Component, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { MachineCore } from './MachineCore';
import { StaticCoreFallback } from './StaticCoreFallback';
import { usePortfolio } from '@/components/portfolio-provider';

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully fall back to static architectural SVG
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface CoreCanvasProps {
  onSceneReady?: () => void;
}

export default function CoreCanvas({ onSceneReady }: CoreCanvasProps) {
  const { lowPower, reducedMotion } = usePortfolio();
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const supported = checkWebGLSupport();
    setWebglOk(supported);
    if (!supported) onSceneReady?.();
  }, [onSceneReady]);

  if (webglOk === null) {
    return (
      <div className="fixed inset-0 z-0 flex items-center justify-center opacity-70">
        <StaticCoreFallback />
      </div>
    );
  }

  if (!webglOk || contextLost) {
    return (
      <div className="fixed inset-0 z-0 flex items-center justify-center opacity-80">
        <StaticCoreFallback />
      </div>
    );
  }

  return (
    <WebGLErrorBoundary
      fallback={
        <div className="fixed inset-0 z-0 flex items-center justify-center opacity-80">
          <StaticCoreFallback />
        </div>
      }
    >
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      >
        <Canvas
          dpr={lowPower ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 0.2, 6.8], fov: 38, near: 0.1, far: 40 }}
          gl={{
            antialias: !lowPower,
            alpha: true,
            powerPreference: lowPower ? 'low-power' : 'high-performance',
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            canvas.addEventListener('webglcontextlost', onLost, false);
          }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
        >
          {/* Procedural studio lighting rig (zero external HDR downloads) */}
          <ambientLight intensity={0.62} color="#D8DEE8" />
          <directionalLight position={[5, 7, 5]} intensity={1.75} color="#F2F0E9" />
          <directionalLight position={[-5, -2, 3]} intensity={0.78} color="#FF6A2B" />
          <directionalLight position={[0, 4, -6]} intensity={0.92} color="#C6FF3D" />
          <hemisphereLight args={['#E5E7EB', '#07080A', 0.45]} />

          <MachineCore
            lowPower={lowPower}
            reducedMotion={reducedMotion}
            onReady={onSceneReady}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
