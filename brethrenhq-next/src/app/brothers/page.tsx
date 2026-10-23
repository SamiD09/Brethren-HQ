import Link from 'next/link';
import type { Metadata } from 'next';
import { Avatar } from '@/components/ui/avatar';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { getBrothers } from '@/server/db/queries';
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

interface BrothersPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: BrothersPageProps): Promise<Metadata> {
  const params = await searchParams;
  const isFiltered = Boolean(params.q || (params.page && params.page !== '1'));
  const title = params.q
    ? formatTitle(`Brothers matching "${params.q}"`)
    : formatTitle('Brothers Directory');
  const description = formatDescription(
    copy.brothers.description,
    'Directory of developers and designers in the BrethrenHQ collective.',
  );

  return {
    title,
    description,
    alternates: {
      canonical: getCanonicalUrl('/brothers'),
    },
    robots: isFiltered
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/brothers`,
      siteName: SITE_NAME,
      images: [{ url: '/api/og/default', width: 1200, height: 630, alt: 'Brothers Directory' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/api/og/default'],
    },
  };
}

export default async function BrothersPage({ searchParams }: BrothersPageProps) {
  const params = await searchParams;
  const search = params.q || '';
  const currentPage = Math.max(1, parseInt(params.page || '1', 10) || 1);
  const pageSize = 15;

  const { items: members, total, totalPages } = await getBrothers({
    search,
    page: currentPage,
    pageSize,
  });

  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Brothers', url: '/brothers' },
  ]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <JsonLd data={breadcrumbs} />
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div className="space-y-1">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
            Member Register &middot; {total} {total === 1 ? 'Brother' : 'Brothers'}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
            {copy.brothers.title}
          </h1>
          <p className="font-sans text-sm text-[var(--muted)] max-w-xl">
            {copy.brothers.description}
          </p>
        </div>

        {/* Search Bar */}
        <form method="GET" action="/brothers" className="flex items-center gap-2">
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder={copy.brothers.searchPlaceholder}
            className="h-9 px-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ember)] w-48 sm:w-64"
          />
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
          {search && (
            <Link href="/brothers">
              <Button type="button" variant="ghost" size="sm">
                Clear
              </Button>
            </Link>
          )}
        </form>
      </div>

      {/* Directory Ledger Table */}
      {members.length > 0 ? (
        <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[30%]">Member</TableHead>
                <TableHead className="w-[25%]">Role & Focus</TableHead>
                <TableHead className="w-[25%]">Skills</TableHead>
                <TableHead className="w-[20%] text-right">Location & Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.id} className="group">
                  <TableCell>
                    <Link
                      href={`/profile/${m.slug}`}
                      className="flex items-center gap-3 group-hover:text-[var(--ember)] transition-colors"
                    >
                      <Avatar
                        src={m.avatarUrl || m.user?.image}
                        name={m.displayName || 'Member'}
                        size="md"
                      />
                      <div>
                        <div className="font-medium text-[var(--ink)] group-hover:text-[var(--ember)] transition-colors">
                          {m.displayName || 'Member'}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--muted)]">
                          @{m.slug}
                        </div>
                      </div>
                    </Link>
                  </TableCell>

                  <TableCell>
                    <div className="font-mono text-xs text-[var(--ink)]">
                      {m.roleTitle || 'Member'}
                    </div>
                    {m.bio && (
                      <div className="font-sans text-xs text-[var(--muted)] line-clamp-1 mt-0.5 max-w-xs">
                        {m.bio}
                      </div>
                    )}
                  </TableCell>

                  <TableCell>
                    {m.skills && m.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {m.skills.slice(0, 3).map((skill: string) => (
                          <span
                            key={skill}
                            className="font-mono text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[var(--paper)] border border-[var(--line)] text-[var(--muted)]"
                          >
                            {skill}
                          </span>
                        ))}
                        {m.skills.length > 3 && (
                          <span className="font-mono text-[10px] text-[var(--muted)] self-center">
                            +{m.skills.length - 3}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="font-mono text-xs text-[var(--muted)]">&mdash;</span>
                    )}
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="font-mono text-xs text-[var(--muted)]">
                      {m.location || 'Distributed'}
                    </div>
                    <Link
                      href={`/profile/${m.slug}`}
                      className="inline-block font-mono text-[11px] text-[var(--ember)] hover:underline mt-1"
                    >
                      View profile &rarr;
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="rounded-[6px] border border-dashed border-[var(--line)] p-12 text-center bg-[var(--surface)]/30 space-y-3">
          <p className="font-serif text-lg font-medium text-[var(--ink)]">
            {copy.empty.noMembers}
          </p>
          <p className="font-sans text-xs sm:text-sm text-[var(--muted)] max-w-sm mx-auto">
            {copy.brothers.emptySearch}
          </p>
          {search && (
            <div className="pt-2">
              <Link href="/brothers">
                <Button variant="secondary" size="sm">
                  View all members
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[var(--line)] pt-4 font-mono text-xs text-[var(--muted)]">
          <div>
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            {currentPage > 1 ? (
              <Link href={`/brothers?page=${currentPage - 1}${search ? `&q=${encodeURIComponent(search)}` : ''}`}>
                <Button variant="secondary" size="sm">
                  &larr; Previous
                </Button>
              </Link>
            ) : null}
            {currentPage < totalPages ? (
              <Link href={`/brothers?page=${currentPage + 1}${search ? `&q=${encodeURIComponent(search)}` : ''}`}>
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
