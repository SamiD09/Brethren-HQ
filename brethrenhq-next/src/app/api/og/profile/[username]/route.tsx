import { ImageResponse } from 'next/og';
import { getProfileBySlug } from '@/server/db/queries';
import { getDefaultOgResponse } from '@/app/api/og/default/route';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const data = await getProfileBySlug(username);

  // Return fallback generic card for private or non-indexable profiles
  if (!data || !data.profile.isPublic || !data.profile.searchIndexable) {
    return getDefaultOgResponse();
  }

  const { profile, projects } = data;
  const skills = (profile.skills || []).slice(0, 5);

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#1C1A16' }}>brethren</div>
            <div style={{ fontSize: '16px', fontFamily: 'monospace', color: '#B8431F', marginTop: '4px' }}>hq</div>
          </div>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '16px',
              padding: '6px 14px',
              border: '1px solid #DDD6C6',
              backgroundColor: '#FBF9F3',
              color: '#6B655A',
            }}
          >
            MEMBER DIRECTORY
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: '54px', fontWeight: 600, color: '#1C1A16', lineHeight: 1.1 }}>
            {profile.displayName}
          </div>
          <div
            style={{
              fontSize: '22px',
              fontFamily: 'monospace',
              color: '#B8431F',
            }}
          >
            {profile.roleTitle || 'Member'}
            {profile.location ? ` • ${profile.location}` : ''}
          </div>
          {profile.bio ? (
            <div
              style={{
                fontSize: '22px',
                fontFamily: 'sans-serif',
                color: '#6B655A',
                maxWidth: '850px',
                lineHeight: 1.4,
              }}
            >
              {profile.bio.length > 140 ? `${profile.bio.slice(0, 140)}...` : profile.bio}
            </div>
          ) : null}

          {skills.length > 0 ? (
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              {skills.map((skill) => (
                <div
                  key={skill}
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '16px',
                    padding: '4px 12px',
                    backgroundColor: '#FBF9F3',
                    border: '1px solid #DDD6C6',
                    color: '#1C1A16',
                  }}
                >
                  {skill}
                </div>
              ))}
            </div>
          ) : null}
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
          <div>brethrenhq.xyz/profile/{profile.slug}</div>
          <div>{projects.length} {projects.length === 1 ? 'PROJECT' : 'PROJECTS'}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
