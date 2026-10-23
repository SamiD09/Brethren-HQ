import { describe, it, expect } from 'vitest';
import {
  SITE_NAME,
  SITE_URL,
  formatTitle,
  formatDescription,
  getCanonicalUrl,
  safeJsonLd,
  buildWebsiteJsonLd,
  buildOrganizationJsonLd,
  buildProfileJsonLd,
  buildProjectJsonLd,
  buildBreadcrumbsJsonLd,
} from '@/lib/seo';
import nextConfig from '../../next.config';

describe('SEO Utilities & Metadata Formatting', () => {
  it('formats titles with collective suffix within search engine limits', () => {
    const title = formatTitle('Ada Okafor, Full-stack Developer');
    expect(title).toBe('Ada Okafor, Full-stack Developer | BrethrenHQ');
    expect(title.length).toBeLessThanOrEqual(60);

    // If title is already long, truncates before appending suffix
    const veryLongTitle = 'This is an exceedingly long title describing a complex system architecture in unprecedented detail';
    const formatted = formatTitle(veryLongTitle);
    expect(formatted.endsWith(' | BrethrenHQ')).toBe(true);
    expect(formatted.length).toBeLessThanOrEqual(60);

    // Preserves existing suffix without duplication
    expect(formatTitle('Projects | BrethrenHQ')).toBe('Projects | BrethrenHQ');
  });

  it('formats and cleans meta descriptions within 155 chars', () => {
    const raw = '  A private collective of engineers and designers.\nBuilding tools with craft and quiet confidence.  ';
    const cleaned = formatDescription(raw);
    expect(cleaned).toBe('A private collective of engineers and designers. Building tools with craft and quiet confidence.');
    expect(cleaned.length).toBeLessThanOrEqual(155);

    // Truncates long text cleanly
    const longText = 'A'.repeat(200);
    const truncated = formatDescription(longText);
    expect(truncated.length).toBeLessThanOrEqual(155);
    expect(truncated.endsWith('...')).toBe(true);

    // Falls back if text is empty
    expect(formatDescription(null, 'Fallback description')).toBe('Fallback description');
  });

  it('builds canonical URLs cleanly as absolute links without trailing parameters', () => {
    expect(getCanonicalUrl('/')).toBe(SITE_URL);
    expect(getCanonicalUrl('/brothers')).toBe(`${SITE_URL}/brothers`);
    expect(getCanonicalUrl('projects')).toBe(`${SITE_URL}/projects`);
    expect(getCanonicalUrl('/projects?type=web')).toBe(`${SITE_URL}/projects`);
  });

  it('safely escapes JSON-LD to prevent HTML script injection', () => {
    const malicious = {
      name: '<script>alert("xss")</script>',
      bio: 'Craft & Code > Hype',
    };
    const jsonString = safeJsonLd(malicious);
    expect(jsonString).not.toContain('<script>');
    expect(jsonString).toContain('\\u003cscript\\u003e');
    expect(jsonString).toContain('\\u003e');
    expect(jsonString).toContain('\\u0026');
  });
});

describe('Structured Data (JSON-LD) Schemas', () => {
  it('generates schema.org WebSite JSON-LD with sitelinks search action', () => {
    const schema = buildWebsiteJsonLd() as any;
    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('WebSite');
    expect(schema.name).toBe(SITE_NAME);
    expect(schema.url).toBe(SITE_URL);
    expect(schema.potentialAction['@type']).toBe('SearchAction');
  });

  it('generates schema.org Organization JSON-LD', () => {
    const schema = buildOrganizationJsonLd() as any;
    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('Organization');
    expect(schema.name).toBe(SITE_NAME);
    expect(schema.logo).toBe(`${SITE_URL}/apple-touch-icon.svg`);
  });

  it('generates ProfilePage and Person JSON-LD for indexable profiles', () => {
    const profile = {
      displayName: 'Ada Okafor',
      slug: 'adaokafor',
      roleTitle: 'Full-stack Engineer',
      bio: 'Crafting resilient distributed systems.',
      avatarUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      location: 'Lagos, Nigeria',
      locationPublic: true,
      githubUrl: 'https://github.com/adaokafor',
      githubPublic: true,
      portfolioUrl: 'https://ada.dev',
      portfolioPublic: true,
      skills: ['TypeScript', 'Go', 'PostgreSQL'],
    };

    const schema = buildProfileJsonLd(profile) as any;
    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('ProfilePage');
    expect(schema.mainEntity['@type']).toBe('Person');
    expect(schema.mainEntity.name).toBe('Ada Okafor');
    expect(schema.mainEntity.jobTitle).toBe('Full-stack Engineer');
    expect(schema.mainEntity.sameAs).toContain('https://github.com/adaokafor');
    expect(schema.mainEntity.sameAs).toContain('https://ada.dev');
    expect(schema.mainEntity.knowsAbout).toEqual(['TypeScript', 'Go', 'PostgreSQL']);
  });

  it('generates SoftwareSourceCode or CreativeWork JSON-LD for projects', () => {
    const project = {
      id: 'proj-001',
      title: 'Distributed Log Engine',
      description: 'A lightweight append-only log engine.',
      projectType: 'cli',
      source: 'github' as const,
      repoUrl: 'https://github.com/brethren/log-engine',
      demoUrl: 'https://log-engine.dev',
      technologies: ['Rust', 'Raft'],
      ownerName: 'Alex',
    };

    const schema = buildProjectJsonLd(project) as any;
    expect(schema['@context']).toBe('https://schema.org');
    expect(schema['@type']).toBe('SoftwareSourceCode');
    expect(schema.name).toBe('Distributed Log Engine');
    expect(schema.programmingLanguage).toEqual(['Rust', 'Raft']);
    expect(schema.codeRepository).toBe('https://github.com/brethren/log-engine');
  });

  it('generates BreadcrumbList with correct hierarchy', () => {
    const breadcrumbs = buildBreadcrumbsJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Projects', url: '/projects' },
      { name: 'Log Engine', url: '/project/proj-001' },
    ]) as any;

    expect(breadcrumbs['@context']).toBe('https://schema.org');
    expect(breadcrumbs['@type']).toBe('BreadcrumbList');
    expect(breadcrumbs.itemListElement).toHaveLength(3);
    expect(breadcrumbs.itemListElement[0].position).toBe(1);
    expect(breadcrumbs.itemListElement[0].item).toBe(SITE_URL);
    expect(breadcrumbs.itemListElement[1].position).toBe(2);
    expect(breadcrumbs.itemListElement[1].item).toBe(`${SITE_URL}/projects`);
    expect(breadcrumbs.itemListElement[2].position).toBe(3);
    expect(breadcrumbs.itemListElement[2].item).toBe(`${SITE_URL}/project/proj-001`);
  });
});

describe('Legacy 301/308 Redirect Configurations', () => {
  it('configures permanent redirects for all legacy Django and React routes', async () => {
    expect(typeof nextConfig.redirects).toBe('function');
    const redirects = await (nextConfig.redirects as Function)();

    const requiredRedirects = [
      { source: '/api/profiles', dest: '/brothers' },
      { source: '/api/profiles/:slug', dest: '/profile/:slug' },
      { source: '/api/projects', dest: '/projects' },
      { source: '/api/projects/:id', dest: '/project/:id' },
      { source: '/accounts/:path*', dest: '/login' },
      { source: '/oauth/callback', dest: '/login' },
      { source: '/api/auth/login', dest: '/login' },
      { source: '/members', dest: '/brothers' },
      { source: '/members/:slug', dest: '/profile/:slug' },
      { source: '/directory', dest: '/brothers' },
      { source: '/showcase', dest: '/projects' },
      { source: '/feed', dest: '/projects' },
      { source: '/home', dest: '/' },
    ];

    for (const req of requiredRedirects) {
      const match = redirects.find(
        (r: any) => r.source === req.source && r.destination === req.dest,
      );
      expect(match).toBeDefined();
      expect(match.permanent).toBe(true);
    }
  });
});
