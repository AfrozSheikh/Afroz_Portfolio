import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#07080A',
          borderRadius: 36,
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              width: 96,
              height: 18,
              borderRadius: 6,
              backgroundColor: '#C6FF3D',
            }}
          />
          <div
            style={{
              width: 112,
              height: 18,
              borderRadius: 6,
              backgroundColor: '#F2F0E9',
              opacity: 0.9,
            }}
          />
          <div
            style={{
              width: 82,
              height: 18,
              borderRadius: 6,
              backgroundColor: '#FF6A2B',
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
