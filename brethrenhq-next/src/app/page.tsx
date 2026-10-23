import Link from 'next/link';
import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { ProjectCard } from '@/components/shared/project-card';
import { getRecentProjects } from '@/server/db/queries';
import { copy } from '@/lib/copy';
import {
  SITE_NAME,
  SITE_URL,
  formatDescription,
  getCanonicalUrl,
  buildWebsiteJsonLd,
  buildOrganizationJsonLd,
} from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: 'BrethrenHQ — Private Workshop & Directory',
  description: formatDescription(copy.home.heroSubheading, copy.brand.tagline),
  alternates: {
    canonical: getCanonicalUrl('/'),
  },
  openGraph: {
    title: 'BrethrenHQ — Private Workshop & Directory',
    description: formatDescription(copy.home.heroSubheading, copy.brand.tagline),
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{ url: '/api/og/default', width: 1200, height: 630, alt: 'BrethrenHQ Collective' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BrethrenHQ — Private Workshop & Directory',
    description: formatDescription(copy.home.heroSubheading, copy.brand.tagline),
    images: ['/api/og/default'],
  },
};

export default async function HomePage() {
  const recentProjects = await getRecentProjects(6);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16 sm:space-y-24">
      <JsonLd data={[buildWebsiteJsonLd(), buildOrganizationJsonLd()]} />
      {/* Hero Section */}
      <section className="space-y-6 max-w-3xl">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--ember)]" />
          <span>{copy.brand.name} · {copy.brand.suffix}</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[var(--ink)] tracking-tight leading-[1.1]">
          {copy.home.heroHeading}
        </h1>
        <p className="font-sans text-base sm:text-lg text-[var(--muted)] leading-relaxed">
          {copy.home.heroSubheading}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link href="/projects">
            <Button variant="primary" size="md">
              {copy.home.exploreProjects}
            </Button>
          </Link>
          <Link href="/brothers">
            <Button variant="secondary" size="md">
              {copy.home.meetBrothers}
            </Button>
          </Link>
        </div>
      </section>

      {/* Recent Projects Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[var(--line)] pb-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
              {copy.home.recentWorkHeading}
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)] mt-0.5">
              {copy.home.recentWorkSubheading}
            </p>
          </div>
          <Link
            href="/projects"
            className="font-mono text-xs text-[var(--ember)] hover:underline flex items-center gap-1"
          >
            <span>{copy.home.viewAllProjects}</span>
            <span>&rarr;</span>
          </Link>
        </div>

        {recentProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        ) : (
          <div className="rounded-[6px] border border-dashed border-[var(--line)] p-8 text-center bg-[var(--surface)]/40 space-y-2">
            <p className="font-serif text-base text-[var(--ink)]">{copy.empty.noProjects}</p>
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)]">
              {copy.projects.emptyList}
            </p>
          </div>
        )}
      </section>

      {/* Collective Principles */}
      <section className="border-t border-[var(--line)] pt-12 space-y-8">
        <div className="space-y-1">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
            How we operate
          </span>
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            Workshop notebook principles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] space-y-2">
            <span className="font-mono text-xs text-[var(--ember)]">01 / CRAFT</span>
            <h3 className="font-serif text-lg font-medium text-[var(--ink)]">Craft over hype</h3>
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              We care about typography, thoughtful systems, clean code, and durable tools. No trend chasing, no vanity metrics.
            </p>
          </div>

          <div className="p-5 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] space-y-2">
            <span className="font-mono text-xs text-[var(--ember)]">02 / ACCESS</span>
            <h3 className="font-serif text-lg font-medium text-[var(--ink)]">Vouched membership</h3>
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              Admission is restricted to developers and designers who have been vouched for by an existing member. No public registrations.
            </p>
          </div>

          <div className="p-5 rounded-[6px] border border-[var(--line)] bg-[var(--surface)] space-y-2">
            <span className="font-mono text-xs text-[var(--ember)]">03 / VERACITY</span>
            <h3 className="font-serif text-lg font-medium text-[var(--ink)]">Real artifacts</h3>
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              Every portfolio item is backed by a verifiable repository, Figma board, or shipping software. What you see is what we built.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
