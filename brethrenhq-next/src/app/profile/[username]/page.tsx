import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Globe, MapPin, Plus, Settings } from 'lucide-react';
import { GithubIcon, TwitterIcon, LinkedinIcon } from '@/components/shared/icons';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ProjectCard } from '@/components/shared/project-card';
import { ReportModal } from '@/components/shared/report-modal';
import { getProfileBySlug } from '@/server/db/queries';
import { getViewer } from '@/server/authorization';
import { copy } from '@/lib/copy';
import {
  SITE_NAME,
  formatTitle,
  formatDescription,
  getCanonicalUrl,
  buildProfileJsonLd,
  buildBreadcrumbsJsonLd,
} from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const data = await getProfileBySlug(username);

  if (!data || !data.profile.isPublic) {
    return {
      title: 'Profile Not Found | BrethrenHQ',
      robots: { index: false, follow: false },
    };
  }

  const { profile } = data;
  const isIndexable = Boolean(profile.searchIndexable);
  const name = profile.displayName || profile.slug;
  const role = profile.roleTitle || 'Member';
  const title = formatTitle(`${name}, ${role}`);
  const description = formatDescription(
    profile.bio,
    `${name} is a ${role} in the BrethrenHQ collective.`,
  );
  const canonicalUrl = getCanonicalUrl(`/profile/${username}`);
  const ogImageUrl = isIndexable ? `/api/og/profile/${username}` : '/api/og/default';

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: isIndexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;
  if (username !== username.toLowerCase()) {
    permanentRedirect(`/profile/${username.toLowerCase()}`);
  }
  const viewer = await getViewer();
  const data = await getProfileBySlug(username, viewer);

  if (!data) {
    notFound();
  }

  const { profile, user, projects, isOwner, isAdmin } = data;

  const jsonLdData: object[] = [];
  if (profile.isPublic && profile.searchIndexable) {
    jsonLdData.push(
      buildBreadcrumbsJsonLd([
        { name: 'Home', url: '/' },
        { name: 'Brothers', url: '/brothers' },
        { name: profile.displayName || profile.slug, url: `/profile/${username}` },
      ]),
      buildProfileJsonLd(profile),
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {jsonLdData.length > 0 && <JsonLd data={jsonLdData} />}
      {/* Owner/Admin Bar */}
      {(isOwner || isAdmin) && (
        <div className="flex items-center justify-between p-3.5 rounded-[4px] border border-[var(--ember)]/30 bg-[var(--ember-subtle)] text-xs font-mono">
          <div className="flex items-center gap-2 text-[var(--ember)]">
            <span className="w-2 h-2 rounded-full bg-[var(--ember)]" />
            <span>{isOwner ? 'Viewing your own profile' : 'Viewing as administrator'}</span>
            {!profile.isPublic && (
              <span className="px-1.5 py-0.5 rounded bg-[var(--paper)] text-[var(--muted)] border border-[var(--line)]">
                Profile is private
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/profile/edit">
              <Button variant="secondary" size="sm" className="gap-1.5 h-7 text-xs">
                <Settings className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Profile Header */}
      <header className="space-y-6 border-b border-[var(--line)] pb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <Avatar
            src={profile.avatarUrl || user.image}
            name={profile.displayName || 'Member'}
            size="xl"
            className="w-20 h-20 text-xl"
          />

          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
                  {profile.displayName || 'Member'}
                </h1>
                <span className="font-mono text-xs text-[var(--muted)]">@{profile.slug}</span>
              </div>
              <ReportModal
                targetType="profile"
                targetId={profile.id}
                targetTitle={profile.displayName || profile.slug}
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              {profile.roleTitle && (
                <span className="font-mono text-xs sm:text-sm text-[var(--ink)] font-medium">
                  {profile.roleTitle}
                </span>
              )}
              {profile.location && (
                <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--muted)]">
                  <MapPin className="w-3.5 h-3.5 text-[var(--muted)]" />
                  <span>{profile.location}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="font-sans text-sm sm:text-base text-[var(--ink)] max-w-2xl leading-relaxed whitespace-pre-line">
            {profile.bio}
          </p>
        )}

        {/* Skills & Focus */}
        {profile.skills && profile.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="font-mono text-xs px-2 py-0.5 rounded-[3px] bg-[var(--surface)] border border-[var(--line)] text-[var(--muted)]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* Social / External Links */}
        {(profile.portfolioUrl || profile.githubUrl || profile.twitterUrl || profile.linkedinUrl) && (
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {profile.portfolioUrl && (
              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors border border-[var(--line)] rounded-[3px] px-2.5 py-1 bg-[var(--surface)]"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Website</span>
              </a>
            )}
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors border border-[var(--line)] rounded-[3px] px-2.5 py-1 bg-[var(--surface)]"
              >
                <GithubIcon className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}
            {profile.twitterUrl && (
              <a
                href={profile.twitterUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors border border-[var(--line)] rounded-[3px] px-2.5 py-1 bg-[var(--surface)]"
              >
                <TwitterIcon className="w-3.5 h-3.5" />
                <span>Twitter / X</span>
              </a>
            )}
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors border border-[var(--line)] rounded-[3px] px-2.5 py-1 bg-[var(--surface)]"
              >
                <LinkedinIcon className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>
            )}
          </div>
        )}
      </header>

      {/* Projects Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
              Work & Projects
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)]">
              {projects.length} {projects.length === 1 ? 'entry' : 'entries'} in the collective archive
            </p>
          </div>

          {isOwner && (
            <Link href="/profile/edit?tab=projects">
              <Button variant="primary" size="sm" className="gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Add project</span>
              </Button>
            </Link>
          )}
        </div>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <ProjectCard
                key={p.id}
                project={{
                  ...p,
                  owner: user,
                  ownerProfile: {
                    slug: profile.slug,
                    displayName: profile.displayName,
                    roleTitle: profile.roleTitle,
                  },
                }}
                showAuthor={false}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[6px] border border-dashed border-[var(--line)] p-12 text-center bg-[var(--surface)]/30 space-y-3">
            <p className="font-serif text-lg font-medium text-[var(--ink)]">
              {copy.empty.noProjects}
            </p>
            <p className="font-sans text-xs sm:text-sm text-[var(--muted)] max-w-sm mx-auto">
              {isOwner
                ? 'You have not added any projects yet. Use the button above to import or add your first piece of work.'
                : 'This brother has not catalogued any public projects yet.'}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
