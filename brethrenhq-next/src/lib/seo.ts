import { SITE_NAME, SITE_URL } from '@/lib/constants';
import type { PublicProfile, PublicProject } from '@/server/privacy';

export { SITE_NAME, SITE_URL };

/**
 * Ensures titles follow the uniform pattern:
 * "<Page/Entity> | BrethrenHQ"
 * Kept under ~60 characters for clean rendering in SERPs.
 */
export function formatTitle(title: string): string {
  const brand = SITE_NAME;
  const clean = title.trim();
  if (clean.endsWith(`| ${brand}`)) {
    return clean.length <= 60 ? clean : `${clean.slice(0, 57 - brand.length).trim()}... | ${brand}`;
  }
  const combined = `${clean} | ${brand}`;
  if (combined.length <= 60) return combined;

  const maxAllowed = 57 - brand.length - 3;
  return `${clean.slice(0, maxAllowed).trim()}... | ${brand}`;
}

/**
 * Trims descriptions cleanly at word boundaries under ~155 characters.
 * Never fabricated; written from real member bio, role, or project description.
 */
export function formatDescription(
  desc: string | null | undefined,
  fallback = '',
): string {
  const text = (desc && desc.trim().length > 0)
    ? desc.trim().replace(/\s+/g, ' ')
    : fallback.trim().replace(/\s+/g, ' ');

  if (text.length <= 155) return text;

  const sub = text.slice(0, 152);
  const lastSpace = sub.lastIndexOf(' ');
  const cleanSlice = lastSpace > 100 ? sub.slice(0, lastSpace) : sub;
  return `${cleanSlice.trim()}...`;
}

/**
 * Returns a self-consistent canonical URL based on the single SITE_URL constant.
 * Strips query parameters and normalizes trailing slashes.
 */
export function getCanonicalUrl(pathname: string): string {
  const withoutQuery = pathname.split('?')[0];
  const normalized = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  if (normalized === '/') {
    return SITE_URL;
  }
  const trimmed = normalized.endsWith('/') ? normalized.slice(0, -1) : normalized;
  return `${SITE_URL}${trimmed}`;
}

/**
 * Safely serializes data into JSON for embedding into <script type="application/ld+json">.
 * Replaces '<', '>', and '&' to protect against script breakout and XSS vulnerabilities.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

/**
 * Schema.org WebSite structured data with SearchAction
 */
export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: 'A private collective of developers and designers.',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/projects?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Schema.org Organization structured data
 */
export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/apple-touch-icon.svg`,
    description: 'A private collective of developers and designers building tools and prototypes.',
    sameAs: ['https://github.com/brethrenhq'],
  };
}

/**
 * Schema.org ProfilePage + Person for public indexable member profiles.
 */
export function buildProfileJsonLd(p: Partial<PublicProfile> & { slug: string }) {
  const sameAs: string[] = [];
  if (p.githubUrl) sameAs.push(p.githubUrl);
  if (p.portfolioUrl) sameAs.push(p.portfolioUrl);
  if (p.twitterUrl) sameAs.push(p.twitterUrl);
  if (p.linkedinUrl) sameAs.push(p.linkedinUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    dateCreated: p.createdAt ? new Date(p.createdAt).toISOString() : undefined,
    mainEntity: {
      '@type': 'Person',
      name: p.displayName || p.slug,
      alternateName: p.slug,
      jobTitle: p.roleTitle || undefined,
      description: p.bio || undefined,
      image: p.avatarUrl || undefined,
      url: getCanonicalUrl(`/profile/${p.slug}`),
      ...(sameAs.length > 0 ? { sameAs } : {}),
      ...(p.skills && p.skills.length > 0 ? { knowsAbout: p.skills } : {}),
    },
  };
}

/**
 * Schema.org CreativeWork or SoftwareSourceCode for public indexable projects.
 */
export function buildProjectJsonLd(
  pj: Partial<PublicProject> & { title: string; id: string },
  owner?: { slug: string; displayName?: string | null } | null,
) {
  const isCode = pj.source === 'github' || Boolean(pj.repoUrl);

  return {
    '@context': 'https://schema.org',
    '@type': isCode ? 'SoftwareSourceCode' : 'CreativeWork',
    name: pj.title,
    description: pj.description,
    url: getCanonicalUrl(`/project/${pj.id}`),
    dateCreated: pj.createdAt ? new Date(pj.createdAt).toISOString() : undefined,
    dateModified: pj.updatedAt ? new Date(pj.updatedAt).toISOString() : undefined,
    ...(pj.ogImageUrl ? { image: pj.ogImageUrl } : {}),
    ...(owner
      ? {
          author: {
            '@type': 'Person',
            name: owner.displayName || owner.slug,
            url: getCanonicalUrl(`/profile/${owner.slug}`),
          },
        }
      : {}),
    ...(isCode && pj.repoUrl ? { codeRepository: pj.repoUrl } : {}),
    ...(pj.technologies && pj.technologies.length > 0
      ? {
          programmingLanguage: pj.technologies,
          keywords: pj.technologies.join(', '),
        }
      : {}),
  };
}

/**
 * Schema.org BreadcrumbList for hierarchical page navigation.
 */
export function buildBreadcrumbsJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : getCanonicalUrl(item.url),
    })),
  };
}
