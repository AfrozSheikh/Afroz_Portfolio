'use client';

import { useId, type CSSProperties, type ReactElement } from 'react';
import type { ProjectVisualKind } from '@/data/content';

interface VisualProps {
  accent: string;
  accent2: string;
  uid: string;
}

const INK = '#F3EFE7';
const MUTED = 'rgba(243,239,231,0.5)';
const PANEL = 'rgba(9,8,14,0.82)';
const STROKE = 'rgba(243,239,231,0.12)';
const delay = (d: string) => ({ '--d': d }) as CSSProperties;

function Monitor({ accent, accent2, uid }: VisualProps) {
  const line = 'M56 222 C 88 204, 108 168, 140 180 S 190 138, 220 160 S 268 118, 300 130 S 334 98, 344 102';
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity="0.45" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="36" y="30" width="328" height="238" rx="16" fill={PANEL} stroke={STROKE} />
      {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
        <circle key={c} cx={56 + i * 13} cy="50" r="4" fill={c} />
      ))}
      <text x="214" y="53" textAnchor="middle" fontSize="8.5" fill={MUTED}>
        monitor.afroz.dev / dashboard
      </text>
      <line x1="36" y1="66" x2="364" y2="66" stroke={STROKE} />
      {[
        ['LCP', '1.2s'],
        ['FCP', '0.8s'],
        ['TTFB', '92ms'],
      ].map(([k, v], i) => (
        <g key={k} transform={`translate(${54 + i * 102} 80)`}>
          <rect width="90" height="36" rx="9" fill="rgba(243,239,231,0.04)" stroke={STROKE} />
          <text x="10" y="14" fontSize="7" fill={MUTED} letterSpacing="1">
            {k}
          </text>
          <text x="10" y="29" fontSize="13" fontWeight="700" fill={INK}>
            {v}
          </text>
          <circle cx="78" cy="12" r="3" fill="#3DF5C8" className="pv-glow" />
        </g>
      ))}
      {[150, 185, 220].map((y) => (
        <line key={y} x1="56" y1={y} x2="344" y2={y} stroke={STROKE} strokeDasharray="2 5" />
      ))}
      <path d={`${line} L344 242 L56 242 Z`} fill={`url(#${uid}-area)`} />
      <path d={line} fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" className="pv-draw" />
      {[
        [220, 160],
        [300, 130],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="4.5" fill="#ff4d4d" />
          <circle cx={x} cy={y} r="4.5" fill="none" stroke="#ff4d4d" strokeWidth="1.5" className="pv-ping" />
        </g>
      ))}
      <g transform="translate(222 196)">
        <g className="pv-float" style={{ '--r': '-5deg', transformBox: 'fill-box', transformOrigin: 'center' } as CSSProperties}>
          <rect width="160" height="62" rx="11" fill="#0b0a10" stroke={accent} strokeOpacity="0.5" />
          <text x="12" y="20" fontSize="8" fill={accent2}>
            MonitoringSDK.init({'{'}
          </text>
          <text x="22" y="34" fontSize="8" fill={INK}>
            apiKey: &apos;pk_live_••••&apos;,
          </text>
          <text x="22" y="48" fontSize="8" fill={INK}>
            trackErrors: <tspan fill="#3DF5C8">true</tspan> {'}'})
          </text>
        </g>
      </g>
      <g transform="translate(14 236)">
        <g className="pv-float" style={{ '--r': '4deg', transformBox: 'fill-box', transformOrigin: 'center' } as CSSProperties}>
          <rect width="84" height="26" rx="13" fill={accent} />
          <text x="42" y="17" textAnchor="middle" fontSize="9" fontWeight="700" fill="#07060B">
            SDK · 5KB
          </text>
        </g>
      </g>
    </>
  );
}

function MapVisual({ accent, accent2, uid }: VisualProps) {
  const pin = 'M0 -20 C -9 -20 -12 -12 -12 -7 C -12 2 0 12 0 12 C 0 12 12 2 12 -7 C 12 -12 9 -20 0 -20 Z';
  const pins: [number, number, string][] = [
    [118, 96, '0s'],
    [288, 108, '0.6s'],
    [256, 214, '1.2s'],
    [132, 206, '1.8s'],
  ];
  return (
    <>
      <defs>
        <pattern id={`${uid}-dots`} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="rgba(243,239,231,0.13)" />
        </pattern>
        <linearGradient id={`${uid}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${uid}-dots)`} />
      <path d="M-10 190 C 80 170, 140 230, 230 200 S 360 120, 420 140" stroke="rgba(243,239,231,0.07)" strokeWidth="14" fill="none" />
      <path d="M150 -10 C 170 80, 130 170, 190 310" stroke="rgba(243,239,231,0.07)" strokeWidth="10" fill="none" />
      {[42, 84, 126].map((r) => (
        <circle key={r} cx="200" cy="150" r={r} fill="none" stroke={accent} strokeOpacity="0.25" strokeDasharray="3 6" />
      ))}
      <g className="pv-sweep">
        <path d="M200 150 L200 20 A130 130 0 0 1 312 85 Z" fill={`url(#${uid}-sweep)`} />
      </g>
      <circle cx="200" cy="150" r="7" fill={INK} />
      <circle cx="200" cy="150" r="7" fill="none" stroke={accent} strokeWidth="2" className="pv-ping" />
      {pins.map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="pv-pop" style={delay(d)}>
            <path d={pin} fill={i % 2 ? accent2 : accent} />
            <circle cx="0" cy="-7" r="4.5" fill="#07060B" />
          </g>
        </g>
      ))}
      <g transform="translate(136 82)">
        <rect width="92" height="22" rx="11" fill={PANEL} stroke={STROKE} />
        <text x="46" y="14.5" textAnchor="middle" fontSize="8" fill={INK}>
          Kirana · 0.4 km
        </text>
      </g>
      <g transform="translate(270 222)">
        <rect width="104" height="22" rx="11" fill={PANEL} stroke={STROKE} />
        <text x="52" y="14.5" textAnchor="middle" fontSize="8" fill={INK}>
          Pharmacy · 1.2 km
        </text>
      </g>
      <g transform="translate(104 252)">
        <rect width="192" height="32" rx="16" fill={PANEL} stroke={accent} strokeOpacity="0.4" />
        <circle cx="20" cy="16" r="4" fill={accent} className="pv-glow" />
        <text x="34" y="19.5" fontSize="9" fill={INK}>
          3 shops nearby have it in stock
        </text>
      </g>
    </>
  );
}

function Scan({ accent, accent2, uid }: VisualProps) {
  const marks: [number, number][] = [
    [176, 122], [224, 122], [168, 110], [184, 108], [216, 108], [232, 110],
    [200, 148], [192, 158], [208, 158], [182, 176], [200, 181], [218, 176],
    [150, 132], [250, 132], [160, 172], [240, 172], [178, 200], [222, 200], [200, 206],
  ];
  const mesh: [number, number][] = [
    [0, 6], [1, 6], [6, 7], [6, 8], [7, 9], [8, 11], [9, 10], [10, 11], [12, 14], [14, 16], [16, 18], [18, 17], [17, 15], [15, 13], [0, 12], [1, 13],
  ];
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-scan`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent} stopOpacity="0" />
          <stop offset="1" stopColor={accent} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={i * 50} y1="0" x2={i * 50} y2="300" stroke="rgba(243,239,231,0.04)" />
      ))}
      <path d="M96 300 C 106 246, 148 226, 200 226 C 252 226, 294 246, 304 300" fill="rgba(243,239,231,0.04)" stroke="rgba(243,239,231,0.2)" />
      <ellipse cx="200" cy="150" rx="58" ry="72" fill="rgba(243,239,231,0.04)" stroke="rgba(243,239,231,0.25)" />
      {mesh.map(([a, b], i) => (
        <line key={i} x1={marks[a][0]} y1={marks[a][1]} x2={marks[b][0]} y2={marks[b][1]} stroke={accent2} strokeOpacity="0.35" />
      ))}
      {marks.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill={accent} className="pv-glow" style={{ animationDelay: `${(i % 6) * 0.2}s` }} />
      ))}
      <g className="pv-breathe">
        {[
          'M128 76 L128 58 L146 58',
          'M254 58 L272 58 L272 76',
          'M272 222 L272 240 L254 240',
          'M146 240 L128 240 L128 222',
        ].map((d) => (
          <path key={d} d={d} fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        ))}
      </g>
      <g transform="translate(128 38)">
        <rect width="86" height="16" rx="3" fill={accent} />
        <text x="6" y="11.5" fontSize="8" fontWeight="700" fill="#07060B">
          FACE 01 · 98.4%
        </text>
      </g>
      <g className="pv-scan">
        <rect x="118" y="22" width="164" height="30" fill={`url(#${uid}-scan)`} />
        <rect x="118" y="51" width="164" height="1.5" fill={accent} />
      </g>
      <g transform="translate(20 24)">
        <circle cx="6" cy="6" r="4.5" fill="#ff4d4d" className="pv-blink" />
        <text x="16" y="9.5" fontSize="9" fill={INK}>
          REC 00:42:17
        </text>
      </g>
      <g transform="translate(286 92)">
        <rect width="102" height="26" rx="13" fill="rgba(255,91,35,0.14)" stroke={accent} />
        <text x="51" y="16.5" textAnchor="middle" fontSize="8.5" fill={INK} className="pv-blink">
          ⚠ Looking away 2.3s
        </text>
      </g>
      <g transform="translate(298 128)">
        <rect width="78" height="24" rx="12" fill="rgba(61,245,200,0.12)" stroke="#3DF5C8" strokeOpacity="0.6" />
        <text x="39" y="15.5" textAnchor="middle" fontSize="8.5" fill="#3DF5C8">
          Faces: 1 ✓
        </text>
      </g>
    </>
  );
}

function Chat({ accent, accent2 }: VisualProps) {
  const tiles: [number, number, string, string, string][] = [
    [24, 40, 'MA', 'Maya · ES', '#3b2a6b'],
    [152, 40, 'KE', 'Ken · JP', '#4a1f3a'],
    [24, 136, 'AF', 'Afroz · IN', '#1d3b47'],
    [152, 136, 'LE', 'Léa · FR', '#3d3018'],
  ];
  return (
    <>
      {tiles.map(([x, y, ini, name, bg], i) => (
        <g key={name} transform={`translate(${x} ${y})`}>
          <rect width="120" height="88" rx="12" fill={bg} />
          <circle cx="60" cy="40" r="18" fill="rgba(243,239,231,0.14)" />
          <text x="60" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>
            {ini}
          </text>
          <rect x="8" y="66" width={name.length * 5.4 + 12} height="15" rx="7.5" fill="rgba(7,6,11,0.6)" />
          <text x="14" y="76.5" fontSize="7.5" fill={INK}>
            {name}
          </text>
          {i === 0 && <rect width="120" height="88" rx="12" fill="none" stroke={accent} strokeWidth="3" className="pv-glow" />}
        </g>
      ))}
      <g transform="translate(58 236)">
        <rect width="180" height="30" rx="15" fill={PANEL} stroke={STROKE} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={26 + i * 34} cy="15" r="8" fill="rgba(243,239,231,0.12)" />
        ))}
        <circle cx="152" cy="15" r="9" fill="#ff4d4d" />
      </g>
      <g transform="translate(282 48)">
        <g className="pv-bubble" style={delay('0s')}>
          <rect width="104" height="28" rx="12" fill="rgba(243,239,231,0.1)" />
          <text x="12" y="18" fontSize="9" fill={INK}>
            ¡Hola! ¿Qué tal? 👋
          </text>
        </g>
      </g>
      <g transform="translate(296 88)">
        <g className="pv-bubble" style={delay('0.8s')}>
          <rect width="90" height="28" rx="12" fill={accent} />
          <text x="12" y="18" fontSize="9" fontWeight="600" fill="#07060B">
            Konnichiwa!
          </text>
        </g>
      </g>
      <g transform="translate(282 128)">
        <g className="pv-bubble" style={delay('1.6s')}>
          <rect width="100" height="28" rx="12" fill="rgba(243,239,231,0.1)" />
          <text x="12" y="18" fontSize="9" fill={INK}>
            Let&apos;s practice 🎧
          </text>
        </g>
      </g>
      <g transform="translate(366 124)">
        <g className="pv-pop" style={delay('2.2s')}>
          <circle r="12" fill={accent2} />
          <text y="4" textAnchor="middle" fontSize="11">
            🔥
          </text>
        </g>
      </g>
      <g transform="translate(282 170)">
        <rect width="48" height="22" rx="11" fill="rgba(243,239,231,0.1)" />
        <g className="pv-typing" fill={INK}>
          <circle cx="14" cy="11" r="2.6" />
          <circle cx="24" cy="11" r="2.6" />
          <circle cx="34" cy="11" r="2.6" />
        </g>
      </g>
    </>
  );
}

function Route({ accent, accent2, uid }: VisualProps) {
  const route = 'M60 232 C 100 192, 132 200, 172 162 S 248 92, 288 106 S 330 72, 346 56';
  const stops: [number, number, string][] = [
    [60, 232, 'DAY 1'],
    [172, 162, 'DAY 2'],
    [288, 106, 'DAY 3'],
    [346, 56, 'DAY 4'],
  ];
  return (
    <>
      <defs>
        <pattern id={`${uid}-dots`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="rgba(243,239,231,0.12)" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill={`url(#${uid}-dots)`} />
      <path d="M20 120 C 60 80, 140 90, 160 130 S 120 220, 60 250 S -10 170, 20 120 Z" fill="rgba(243,239,231,0.04)" />
      <path d="M230 40 C 300 10, 390 30, 380 100 S 300 170, 250 140 S 190 70, 230 40 Z" fill="rgba(243,239,231,0.04)" />
      <path d={route} fill="none" stroke="rgba(243,239,231,0.22)" strokeWidth="2" strokeDasharray="3 6" />
      <path d={route} fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" className="pv-draw" />
      {stops.map(([x, y, label], i) => (
        <g key={label} transform={`translate(${x} ${y})`}>
          <circle r="7" fill="#07060B" stroke={accent} strokeWidth="2.2" />
          <circle r="2.5" fill={accent} />
          <g transform={`translate(${i % 2 ? -50 : 12} ${i % 2 ? 6 : -24})`}>
            <rect width="40" height="16" rx="8" fill={PANEL} stroke={STROKE} />
            <text x="20" y="11" textAnchor="middle" fontSize="7.5" fill={INK}>
              {label}
            </text>
          </g>
        </g>
      ))}
      <circle r="5" fill={INK}>
        <animateMotion dur="4.5s" repeatCount="indefinite" path={route} rotate="auto" />
      </circle>
      <g transform="translate(24 24)">
        <rect width="118" height="48" rx="12" fill={PANEL} stroke={STROKE} />
        <g transform="translate(20 17)" stroke="#FFC53D" strokeWidth="1.6" strokeLinecap="round">
          <circle r="3.6" fill="#FFC53D" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="5.6" y1="0" x2="7.8" y2="0" transform={`rotate(${a})`} />
          ))}
        </g>
        <text x="34" y="22" fontSize="13" fontWeight="700" fill={INK}>
          28°C
        </text>
        <text x="12" y="37" fontSize="7.5" fill={MUTED}>
          Clear skies · great week
        </text>
      </g>
      <g transform="translate(224 214)">
        <rect width="156" height="60" rx="12" fill={PANEL} stroke={accent2} strokeOpacity="0.45" />
        <text x="12" y="18" fontSize="7.5" fill={MUTED} letterSpacing="1">
          AI ESTIMATE / BUDGET
        </text>
        <text x="12" y="35" fontSize="11" fontWeight="700" fill={INK}>
          ₹18,400 / ₹20,000
        </text>
        <rect x="12" y="44" width="132" height="5" rx="2.5" fill="rgba(243,239,231,0.1)" />
        <rect x="12" y="44" width="121" height="5" rx="2.5" fill={accent2} className="pv-grow" />
      </g>
    </>
  );
}

function Vote({ accent, accent2 }: VisualProps) {
  const bars: [string, number, string, string][] = [
    ['Candidate A', 0.62, accent, '0s'],
    ['Candidate B', 0.27, accent2, '0.2s'],
    ['Candidate C', 0.11, INK, '0.4s'],
  ];
  return (
    <>
      <circle cx="122" cy="132" r="66" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="6 10" className="pv-orbit" style={{ '--ox': '122px', '--oy': '132px' } as CSSProperties} />
      <circle cx="122" cy="132" r="52" fill="rgba(243,239,231,0.05)" stroke="rgba(243,239,231,0.18)" />
      <circle cx="104" cy="122" r="4" fill={INK} />
      <circle cx="140" cy="122" r="4" fill={INK} />
      <path d="M102 146 Q 122 162 142 146" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(166 178)">
        <circle r="18" fill="#3DF5C8" />
        <path d="M-8 0 L-2 6 L9 -6" fill="none" stroke="#07060B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="pv-check" />
      </g>
      <g transform="translate(56 222)">
        <rect width="132" height="24" rx="12" fill="rgba(61,245,200,0.12)" stroke="#3DF5C8" strokeOpacity="0.6" />
        <text x="66" y="15.5" textAnchor="middle" fontSize="8" fill="#3DF5C8" letterSpacing="0.6">
          VERIFIED · DISTRICT 07
        </text>
      </g>
      <g transform="translate(222 64)">
        <circle cx="4" cy="-3" r="3.5" fill="#ff4d4d" className="pv-blink" />
        <text x="14" y="0" fontSize="8.5" fill={MUTED} letterSpacing="1.5">
          LIVE RESULTS
        </text>
      </g>
      {bars.map(([name, pct, color, d], i) => (
        <g key={name} transform={`translate(222 ${96 + i * 50})`}>
          <text x="0" y="0" fontSize="9" fill={INK}>
            {name}
          </text>
          <text x="156" y="0" textAnchor="end" fontSize="9" fontWeight="700" fill={INK}>
            {Math.round(pct * 100)}%
          </text>
          <rect x="0" y="9" width="156" height="10" rx="5" fill="rgba(243,239,231,0.08)" />
          <rect x="0" y="9" width={156 * pct} height="10" rx="5" fill={color} className="pv-grow" style={delay(d)} />
        </g>
      ))}
    </>
  );
}

const VISUALS: Record<ProjectVisualKind, (p: VisualProps) => ReactElement> = {
  monitor: Monitor,
  map: MapVisual,
  scan: Scan,
  chat: Chat,
  route: Route,
  vote: Vote,
};

export function ProjectVisual({
  kind,
  accent,
  accent2,
  className,
}: {
  kind: ProjectVisualKind;
  accent: string;
  accent2: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const Visual = VISUALS[kind];
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" className={`font-mono ${className ?? ''}`} aria-hidden>
      <Visual accent={accent} accent2={accent2} uid={uid} />
    </svg>
  );
}
