import Link from 'next/link';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import type { PublicProject } from '@/server/privacy';

export interface ProjectCardProps {
  project: PublicProject & {
    owner?: {
      id: string;
      name: string;
      image?: string | null;
    };
    ownerProfile?: {
      slug: string;
      displayName: string | null;
      roleTitle?: string | null;
    } | null;
  };
  showAuthor?: boolean;
}

export function ProjectCard({ project, showAuthor = true }: ProjectCardProps) {
  const typeBadgeVariant: Record<string, 'default' | 'ember' | 'moss' | 'muted'> = {
    github: 'default',
    figma: 'ember',
    manual: 'moss',
  };

  const authorName = project.ownerProfile?.displayName || project.owner?.name || 'Member';
  const authorSlug = project.ownerProfile?.slug;
  const thumbnail = project.ogImageUrl;
  const liveUrl = project.demoUrl;

  return (
    <article className="group flex flex-col justify-between rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden transition-colors hover:border-[var(--muted)]">
      <div>
        {/* Thumbnail area */}
        <Link href={`/project/${project.id}`} className="block relative aspect-[16/9] w-full overflow-hidden bg-[var(--paper)] border-b border-[var(--line)]">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={project.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-top transition-opacity duration-200 group-hover:opacity-95"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
                {project.projectType} entry
              </span>
              <span className="font-serif text-lg font-medium text-[var(--ink)] mt-1 line-clamp-1">
                {project.title}
              </span>
            </div>
          )}
          <div className="absolute top-2.5 right-2.5">
            <Badge variant={typeBadgeVariant[project.projectType] || 'default'} className="uppercase">
              {project.projectType}
            </Badge>
          </div>
        </Link>

        {/* Content area */}
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg font-semibold text-[var(--ink)] leading-snug">
              <Link href={`/project/${project.id}`} className="hover:text-[var(--ember)] transition-colors">
                {project.title}
              </Link>
            </h3>
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                title="Open live link"
                className="shrink-0 text-[var(--muted)] hover:text-[var(--ink)] transition-colors pt-0.5"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {project.description && (
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)] line-clamp-2 leading-relaxed">
              {project.description}
            </p>
          )}

          {/* Tech tags */}
          {project.technologies && project.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {project.technologies.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[11px] px-1.5 py-0.5 rounded-[3px] bg-[var(--paper)] border border-[var(--line)] text-[var(--muted)]"
                >
                  {tech}
                </span>
              ))}
              {project.technologies.length > 4 && (
                <span className="font-mono text-[11px] px-1.5 py-0.5 text-[var(--muted)]">
                  +{project.technologies.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Author and metadata footer */}
      {showAuthor && (
        <div className="flex items-center justify-between border-t border-[var(--line)] px-4 py-2.5 bg-[var(--paper)]/30 text-xs">
          {authorSlug ? (
            <Link
              href={`/profile/${authorSlug}`}
              className="flex items-center gap-2 text-[var(--ink)] hover:text-[var(--ember)] transition-colors font-sans"
            >
              <Avatar
                src={project.owner?.image}
                name={authorName}
                size="sm"
              />
              <span className="font-medium truncate max-w-[140px]">{authorName}</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2 text-[var(--ink)] font-sans">
              <Avatar
                src={project.owner?.image}
                name={authorName}
                size="sm"
              />
              <span className="font-medium truncate max-w-[140px]">{authorName}</span>
            </div>
          )}

          <time
            dateTime={project.createdAt.toString()}
            className="font-mono text-[11px] text-[var(--muted)] shrink-0"
          >
            {new Date(project.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </time>
        </div>
      )}
    </article>
  );
}
