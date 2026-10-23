import { ImageResponse } from 'next/og';
import { getProjectById } from '@/server/db/queries';
import { getDefaultOgResponse } from '@/app/api/og/default/route';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const projectData = await getProjectById(id);

  // Return fallback generic card for private or non-indexable projects
  if (!projectData || !projectData.isPublic || !projectData.searchIndexable) {
    return getDefaultOgResponse();
  }

  const technologies = (projectData.technologies || []).slice(0, 5);
  const authorName = projectData.ownerProfile?.displayName || projectData.owner.name || 'Member';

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
              color: '#B8431F',
              textTransform: 'uppercase',
            }}
          >
            {projectData.projectType}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: '54px', fontWeight: 600, color: '#1C1A16', lineHeight: 1.15 }}>
            {projectData.title}
          </div>
          <div
            style={{
              fontSize: '22px',
              fontFamily: 'sans-serif',
              color: '#6B655A',
              maxWidth: '850px',
              lineHeight: 1.4,
            }}
          >
            {projectData.description && projectData.description.length > 150
              ? `${projectData.description.slice(0, 150)}...`
              : projectData.description || 'A project by a BrethrenHQ member.'}
          </div>

          <div
            style={{
              fontSize: '20px',
              fontFamily: 'monospace',
              color: '#1C1A16',
              marginTop: '4px',
            }}
          >
            Crafted by {authorName}
          </div>

          {technologies.length > 0 ? (
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              {technologies.map((tech) => (
                <div
                  key={tech}
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '16px',
                    padding: '4px 12px',
                    backgroundColor: '#FBF9F3',
                    border: '1px solid #DDD6C6',
                    color: '#1C1A16',
                  }}
                >
                  {tech}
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
          <div>brethrenhq.xyz/project/{projectData.id}</div>
          <div>WORKSHOP ENTRY</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
