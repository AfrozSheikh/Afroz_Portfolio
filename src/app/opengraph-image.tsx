import { ImageResponse } from 'next/og';
import { content } from '@/data/content';

export const alt = `${content.profile.name} — ${content.profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#07080A',
          padding: '64px 72px',
          position: 'relative',
          color: '#F2F0E9',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Subtle blueprint lines */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(242,240,233,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,240,233,0.05) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Accent glow */}
        <div
          style={{
            position: 'absolute',
            right: '-120px',
            top: '50px',
            width: '520px',
            height: '520px',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(198,255,61,0.22) 0%, rgba(255,106,43,0.08) 45%, rgba(7,8,10,0) 70%)',
          }}
        />

        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: 20,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#C6FF3D',
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 9999,
                backgroundColor: '#C6FF3D',
              }}
            />
            <span>EXPLODED VIEW // CORE PORTFOLIO</span>
          </div>
          <div
            style={{
              fontSize: 18,
              color: '#8B8F98',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            {content.profile.roleDetail}
          </div>
        </div>

        {/* Center content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', zIndex: 1 }}>
          <div
            style={{
              fontSize: 112,
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
            }}
          >
            {content.profile.name}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 34,
              color: '#8B8F98',
              maxWidth: 820,
              lineHeight: 1.3,
            }}
          >
            {`${content.profile.role} — ${content.profile.tagline}`}
          </div>
        </div>

        {/* Bottom schematic bars */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(242,240,233,0.14)',
            paddingTop: '24px',
            zIndex: 1,
          }}
        >
          <div style={{ display: 'flex', gap: '12px' }}>
            {['01', '02', '03', '04', '05', '06'].map((n, i) => (
              <div
                key={n}
                style={{
                  width: 56,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor:
                    i === 0 ? '#C6FF3D' : i === 4 ? '#FF6A2B' : 'rgba(242,240,233,0.22)',
                }}
              />
            ))}
          </div>
          <div style={{ fontSize: 20, color: '#F2F0E9', letterSpacing: '0.06em' }}>
            afroz-sk-portfolio.vercel.app
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
