import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';

export function getDefaultOgResponse() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          backgroundColor: '#F5F1E8',
          color: '#1C1A16',
          border: '12px solid #DDD6C6',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#1C1A16',
            }}
          >
            brethren
          </div>
          <div
            style={{
              fontSize: '18px',
              fontFamily: 'monospace',
              color: '#B8431F',
              marginTop: '4px',
            }}
          >
            hq
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              fontSize: '56px',
              lineHeight: 1.15,
              fontWeight: 600,
              color: '#1C1A16',
              maxWidth: '900px',
            }}
          >
            A private home for the developers and designers we trust.
          </div>
          <div
            style={{
              fontSize: '24px',
              fontFamily: 'sans-serif',
              color: '#6B655A',
              maxWidth: '750px',
            }}
          >
            Portfolio, directory, and workshop index. Built with craft, quiet confidence, and genuine care.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #DDD6C6',
            paddingTop: '24px',
            fontFamily: 'monospace',
            fontSize: '18px',
            color: '#6B655A',
          }}
        >
          <div>brethrenhq.xyz</div>
          <div>MEMBERS &bull; WORKSHOP &bull; ARCHIVE</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}

export async function GET() {
  return getDefaultOgResponse();
}
