'use client';

import React from 'react';

interface StaticCoreFallbackProps {
  broken?: boolean;
  className?: string;
}

/**
 * Architectural SVG exploded-view fallback rendered while WebGL initializes,
 * when prefers-reduced-motion disables live motion, or if WebGL context fails.
 */
export function StaticCoreFallback({ broken = false, className = '' }: StaticCoreFallbackProps) {
  return (
    <div
      className={`pointer-events-none flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 420 500"
        className="h-auto w-full max-w-[440px] opacity-90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="coreGlowSvg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C6FF3D" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#FF6A2B" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#07080A" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="210" cy="250" r="185" fill="url(#coreGlowSvg)" />

        {/* Vertical registration axes */}
        <line
          x1="210"
          y1="44"
          x2="210"
          y2="456"
          stroke="rgba(242,240,233,0.12)"
          strokeDasharray="4 6"
        />
        <line
          x1="92"
          y1="120"
          x2="92"
          y2="380"
          stroke="rgba(198,255,61,0.14)"
          strokeDasharray="2 6"
        />
        <line
          x1="328"
          y1="120"
          x2="328"
          y2="380"
          stroke="rgba(255,106,43,0.14)"
          strokeDasharray="2 6"
        />

        {/* Layer 1: Top Outer Shroud */}
        <g transform={broken ? 'translate(-22 -18) rotate(-8 210 100)' : 'translate(0 0)'}>
          <polygon
            points="210,56 324,104 210,152 96,104"
            fill="#111318"
            stroke="#C6FF3D"
            strokeWidth="1.5"
          />
          <polygon
            points="210,72 288,104 210,136 132,104"
            fill="#07080A"
            stroke="rgba(242,240,233,0.28)"
            strokeWidth="1"
          />
        </g>

        {/* Layer 2: Iris Aperture */}
        <g transform={broken ? 'translate(26 -8) rotate(6 210 156)' : 'translate(0 0)'}>
          <polygon
            points="210,118 308,160 210,202 112,160"
            fill="rgba(17,19,24,0.85)"
            stroke="rgba(242,240,233,0.4)"
            strokeWidth="1.2"
          />
        </g>

        {/* Layer 3: Logic Bus */}
        <g transform={broken ? 'translate(-18 6) rotate(-5 210 214)' : 'translate(0 0)'}>
          <polygon
            points="210,174 334,224 210,274 86,224"
            fill="rgba(17,19,24,0.72)"
            stroke="#FF6A2B"
            strokeWidth="1.4"
          />
          <circle cx="116" cy="224" r="5" fill="#FF6A2B" />
          <circle cx="304" cy="224" r="5" fill="#C6FF3D" />
        </g>

        {/* Layer 4: Reactor Core */}
        <g transform={broken ? 'translate(8 -10)' : 'translate(0 0)'}>
          <ellipse
            cx="210"
            cy="252"
            rx="72"
            ry="28"
            stroke="rgba(198,255,61,0.55)"
            strokeWidth="1"
          />
          <polygon
            points="210,214 238,252 210,290 182,252"
            fill={broken ? '#FF6A2B' : '#C6FF3D'}
            fillOpacity={broken ? '0.75' : '0.9'}
          />
          <polygon
            points="210,224 226,252 210,280 194,252"
            fill="#F2F0E9"
            fillOpacity="0.85"
          />
        </g>

        {/* Layer 5: Cartridge Bay */}
        <g transform={broken ? 'translate(-28 24) rotate(7 210 326)' : 'translate(0 0)'}>
          <polygon
            points="210,280 318,326 210,372 102,326"
            fill="rgba(17,19,24,0.86)"
            stroke="#4DE1FF"
            strokeWidth="1.3"
          />
          <rect x="64" y="318" width="46" height="10" rx="2" fill="#C6FF3D" opacity="0.8" />
          <rect x="310" y="318" width="46" height="10" rx="2" fill="#FF6A2B" opacity="0.8" />
        </g>

        {/* Layer 6: Base Pedestal */}
        <g transform={broken ? 'translate(22 34) rotate(-6 210 392)' : 'translate(0 0)'}>
          <polygon
            points="210,342 332,394 210,446 88,394"
            fill="#111318"
            stroke="rgba(242,240,233,0.34)"
            strokeWidth="1.4"
          />
          <polygon
            points="210,360 282,394 210,428 138,394"
            fill="none"
            stroke="rgba(198,255,61,0.4)"
            strokeWidth="1"
          />
        </g>
      </svg>
    </div>
  );
}
