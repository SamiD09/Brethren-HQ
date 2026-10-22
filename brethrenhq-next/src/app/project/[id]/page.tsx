import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ExternalLink, ArrowLeft, Globe } from 'lucide-react';
import { GithubIcon, FigmaIcon } from '@/components/shared/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { getProjectById } from '@/server/db/queries';
import { getViewer } from '@/server/authorization';

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project || !project.isPublic) {
    return {
      title: 'Project Not Found · BrethrenHQ',
    };
  }

  const authorName = project.ownerProfile?.displayName || project.owner.name || 'Member';

  return {
    title: `${project.title} — by ${authorName} · BrethrenHQ`,
    description: project.description || `A project authored by ${authorName} on BrethrenHQ.`,
    openGraph: {
      title: `${project.title} — by ${authorName}`,
      description: project.description || `A project authored by ${authorName} on BrethrenHQ.`,
      images: [{ url: `/api/og/project/${id}`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — by ${authorName}`,
      description: project.description || `A project authored by ${authorName} on BrethrenHQ.`,
      images: [`/api/og/project/${id}`],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const viewer = await getViewer();
  const project = await getProjectById(id, viewer);

  if (!project) {
    notFound();
  }

  const isOwner = Boolean(viewer?.userId && viewer.userId === project.owner.id);
  const isAdmin = Boolean(viewer?.role === 'admin');
  const authorName = project.ownerProfile?.displayName || project.owner.name || 'Member';
  const authorSlug = project.ownerProfile?.slug;

  const typeBadgeVariant: Record<string, 'default' | 'ember' | 'moss' | 'muted'> = {
    github: 'default',
    figma: 'ember',
    manual: 'moss',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Back Navigation & Owner Controls */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to catalogue</span>
        </Link>

        {(isOwner || isAdmin) && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[var(--ember)] border border-[var(--ember)]/30 bg-[var(--ember-subtle)] px-2 py-0.5 rounded-[3px]">
              {isOwner ? 'Author view' : 'Admin view'}
            </span>
            {authorSlug && (
              <Link href={`/profile/${authorSlug}`}>
                <Button variant="secondary" size="sm">
                  Manage in profile
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Project Header */}
      <header className="space-y-4 border-b border-[var(--line)] pb-8">
        <div className="flex items-center gap-3">
          <Badge variant={typeBadgeVariant[project.projectType] || 'default'} className="uppercase">
            {project.projectType}
          </Badge>
          {!project.isPublic && (
            <Badge variant="muted" className="text-[var(--muted)]">
              Private draft
            </Badge>
          )}
          <time
            dateTime={project.createdAt.toString()}
            className="font-mono text-xs text-[var(--muted)]"
          >
            Catalogued{' '}
            {new Date(project.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </time>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[var(--ink)] leading-tight">
          {project.title}
        </h1>

        {/* Author byline */}
        <div className="flex items-center gap-3 pt-2">
          {authorSlug ? (
            <Link
              href={`/profile/${authorSlug}`}
              className="flex items-center gap-3 group hover:text-[var(--ember)] transition-colors"
            >
              <Avatar
                src={project.owner.image}
                name={authorName}
                size="md"
              />
              <div>
                <div className="font-medium text-sm text-[var(--ink)] group-hover:text-[var(--ember)] transition-colors">
                  {authorName}
                </div>
                {project.ownerProfile?.roleTitle && (
                  <div className="font-mono text-xs text-[var(--muted)]">
                    {project.ownerProfile.roleTitle}
                  </div>
                )}
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Avatar
                src={project.owner.image}
                name={authorName}
                size="md"
              />
              <div>
                <div className="font-medium text-sm text-[var(--ink)]">{authorName}</div>
                {project.ownerProfile?.roleTitle && (
                  <div className="font-mono text-xs text-[var(--muted)]">
                    {project.ownerProfile.roleTitle}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* External Action Links */}
      {(project.demoUrl || project.repoUrl) && (
        <section className="flex flex-wrap items-center gap-3">
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noreferrer">
              <Button variant="primary" size="md" className="gap-2">
                {project.projectType === 'figma' ? (
                  <>
                    <FigmaIcon className="w-4 h-4" />
                    <span>Open in Figma</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    <span>Visit live project</span>
                  </>
                )}
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </Button>
            </a>
          )}

          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary" size="md" className="gap-2">
                <GithubIcon className="w-4 h-4" />
                <span>View repository</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </Button>
            </a>
          )}
        </section>
      )}

      {/* Media / Visual Showcase */}
      <section className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
        {project.projectType === 'figma' && project.demoUrl && project.demoUrl.includes('figma.com') ? (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full bg-[var(--paper)]">
              <iframe
                src={`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(
                  project.demoUrl,
                )}`}
                className="w-full h-full border-0"
                allowFullScreen
                sandbox="allow-scripts allow-same-origin allow-presentation"
                title={`Figma embed for ${project.title}`}
              />
            </div>
            <div className="p-4 border-t border-[var(--line)] bg-[var(--paper)]/50 flex items-center justify-between text-xs font-mono text-[var(--muted)]">
              <span>Interactive Figma preview</span>
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ember)] hover:underline inline-flex items-center gap-1"
              >
                Open directly in Figma &rarr;
              </a>
            </div>
          </div>
        ) : project.ogImageUrl ? (
          <div className="relative aspect-[16/10] w-full bg-[var(--paper)]">
            <Image
              src={project.ogImageUrl}
              alt={project.title}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover object-top"
            />
          </div>
        ) : (
          <div className="p-16 text-center bg-[var(--paper)]/40 space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
              Visual preview not provided
            </span>
            <p className="font-serif text-lg text-[var(--ink)]">
              {project.title}
            </p>
          </div>
        )}
      </section>

      {/* Description & Details */}
      <section className="space-y-6">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--muted)] mb-3">
            About this work
          </h2>
          <div className="font-sans text-base text-[var(--ink)] leading-relaxed whitespace-pre-line">
            {project.description || 'No detailed description provided.'}
          </div>
        </div>

        {/* Technology Stack */}
        {project.technologies && project.technologies.length > 0 && (
          <div className="pt-4 border-t border-[var(--line)] space-y-2">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
              Technologies & Tools
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-xs px-2.5 py-1 rounded-[3px] bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Author Card Footer */}
      {authorSlug && (
        <section className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={project.owner.image}
              name={authorName}
              size="lg"
            />
            <div>
              <div className="font-serif text-lg font-semibold text-[var(--ink)]">
                {authorName}
              </div>
              <div className="font-mono text-xs text-[var(--muted)]">
                {project.ownerProfile?.roleTitle || 'Brother'}
              </div>
            </div>
          </div>
          <Link href={`/profile/${authorSlug}`}>
            <Button variant="secondary" size="sm">
              View full profile &rarr;
            </Button>
          </Link>
        </section>
      )}
    </div>
  );
}
