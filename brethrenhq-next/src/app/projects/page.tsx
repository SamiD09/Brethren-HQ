import Link from 'next/link';
import type { Metadata } from 'next';
import { ProjectCard } from '@/components/shared/project-card';
import { Button } from '@/components/ui/button';
import { getPublicProjects } from '@/server/db/queries';
import { copy } from '@/lib/copy';
import {
  SITE_NAME,
  SITE_URL,
  formatTitle,
  formatDescription,
  getCanonicalUrl,
  buildBreadcrumbsJsonLd,
} from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

interface ProjectsPageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;
    tech?: string;
    page?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: ProjectsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const isFiltered = Boolean(
    params.q ||
      (params.type && params.type !== 'all') ||
      params.tech ||
      (params.page && params.page !== '1'),
  );

  let titleText = 'Projects Archive';
  if (params.q) {
    titleText = `Projects matching "${params.q}"`;
  } else if (params.type && params.type !== 'all') {
    titleText = `${params.type.toUpperCase()} Projects`;
  } else if (params.tech) {
    titleText = `${params.tech} Projects`;
  }

  const title = formatTitle(titleText);
  const description = formatDescription(
    copy.projects.description,
    'Explore curated software, design systems, and digital tools created by BrethrenHQ members.',
  );

  return {
    title,
    description,
    alternates: {
      canonical: getCanonicalUrl('/projects'),
    },
    robots: isFiltered
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/projects`,
      siteName: SITE_NAME,
      images: [{ url: '/api/og/default', width: 1200, height: 630, alt: 'Projects Catalogue' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/api/og/default'],
    },
  };
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;
  const search = params.q || '';
  const projectType = params.type || 'all';
  const technology = params.tech || '';
  const currentPage = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const pageSize = 12;

  const { items: projects, total, totalPages } = await getPublicProjects({
    search,
    projectType: projectType !== 'all' ? projectType : undefined,
    technology: technology || undefined,
    page: currentPage,
    pageSize,
  });

  const typeFilters = [
    { label: 'All types', value: 'all' },
    { label: 'GitHub', value: 'github' },
    { label: 'Figma', value: 'figma' },
    { label: 'Manual', value: 'manual' },
  ];

  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Projects', url: '/projects' },
  ]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <JsonLd data={breadcrumbs} />
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div className="space-y-1">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
            Workshop Catalogue &middot; {total} {total === 1 ? 'Project' : 'Projects'}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
            {copy.projects.title}
          </h1>
          <p className="font-sans text-sm text-[var(--muted)] max-w-xl">
            {copy.projects.description}
          </p>
        </div>

        {/* Search Bar */}
        <form method="GET" action="/projects" className="flex items-center gap-2">
          {projectType !== 'all' && <input type="hidden" name="type" value={projectType} />}
          {technology && <input type="hidden" name="tech" value={technology} />}
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder={copy.projects.searchPlaceholder}
            className="h-9 px-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ember)] w-48 sm:w-64"
          />
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
          {(search || projectType !== 'all' || technology) && (
            <Link href="/projects">
              <Button type="button" variant="ghost" size="sm">
                Reset
              </Button>
            </Link>
          )}
        </form>
      </div>

      {/* Filter Tabs and Active Tags */}
      <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-1 border border-[var(--line)] rounded-[4px] p-1 bg-[var(--surface)]">
          {typeFilters.map((tf) => {
            const isActive = projectType === tf.value;
            const queryParams = new URLSearchParams();
            if (tf.value !== 'all') queryParams.set('type', tf.value);
            if (search) queryParams.set('q', search);
            if (technology) queryParams.set('tech', technology);
            const href = `/projects${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

            return (
              <Link
                key={tf.value}
                href={href}
                className={`px-2.5 py-1 rounded-[3px] transition-colors ${
                  isActive
                    ? 'bg-[var(--ink)] text-[var(--paper)] font-medium'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {tf.label}
              </Link>
            );
          })}
        </div>

        {technology && (
          <div className="flex items-center gap-2">
            <span className="text-[var(--muted)]">Filtered by tech:</span>
            <span className="px-2 py-0.5 rounded-[3px] bg-[var(--ember-subtle)] text-[var(--ember)] border border-[var(--ember)]/30 font-mono">
              {technology}
            </span>
            <Link
              href={`/projects?type=${projectType}${search ? `&q=${encodeURIComponent(search)}` : ''}`}
              className="text-[var(--muted)] hover:text-[var(--ink)] underline"
            >
              remove
            </Link>
          </div>
        )}
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-[6px] border border-dashed border-[var(--line)] p-12 text-center bg-[var(--surface)]/30 space-y-3">
          <p className="font-serif text-lg font-medium text-[var(--ink)]">
            {copy.empty.noProjects}
          </p>
          <p className="font-sans text-xs sm:text-sm text-[var(--muted)] max-w-sm mx-auto">
            {copy.projects.emptySearch}
          </p>
          {(search || projectType !== 'all' || technology) && (
            <div className="pt-2">
              <Link href="/projects">
                <Button variant="secondary" size="sm">
                  Clear filters
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[var(--line)] pt-4 font-mono text-xs text-[var(--muted)]">
          <div>
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            {currentPage > 1 ? (
              <Link
                href={`/projects?page=${currentPage - 1}${projectType !== 'all' ? `&type=${projectType}` : ''}${search ? `&q=${encodeURIComponent(search)}` : ''}${technology ? `&tech=${encodeURIComponent(technology)}` : ''}`}
              >
                <Button variant="secondary" size="sm">
                  &larr; Previous
                </Button>
              </Link>
            ) : null}
            {currentPage < totalPages ? (
              <Link
                href={`/projects?page=${currentPage + 1}${projectType !== 'all' ? `&type=${projectType}` : ''}${search ? `&q=${encodeURIComponent(search)}` : ''}${technology ? `&tech=${encodeURIComponent(technology)}` : ''}`}
              >
                <Button variant="secondary" size="sm">
                  Next &rarr;
                </Button>
              </Link>
            ) : null}
          </div>
        </div>
      )}
    </main>
  );
}
