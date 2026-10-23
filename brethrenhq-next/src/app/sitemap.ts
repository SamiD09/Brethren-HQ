import type { MetadataRoute } from 'next';
import { db } from '@/server/db';
import { profile, project } from '@/server/db/schema';
import { eq, and, isNull } from 'drizzle-orm';
import { SITE_URL } from '@/lib/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/brothers`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/projects`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/rules`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/copyright`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/cookies`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/accessibility`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/security`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];

  try {
    // Only public AND search-indexable profiles
    const publicProfiles = await db
      .select({
        slug: profile.slug,
        updatedAt: profile.updatedAt,
      })
      .from(profile)
      .where(
        and(
          eq(profile.isPublic, true),
          eq(profile.searchIndexable, true),
          isNull(profile.deletedAt),
        ),
      );

    for (const p of publicProfiles) {
      routes.push({
        url: `${SITE_URL}/profile/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }

    // Only public AND search-indexable projects
    const publicProjects = await db
      .select({
        id: project.id,
        updatedAt: project.updatedAt,
      })
      .from(project)
      .where(
        and(
          eq(project.isPublic, true),
          eq(project.searchIndexable, true),
          isNull(project.deletedAt),
        ),
      );

    for (const pj of publicProjects) {
      routes.push({
        url: `${SITE_URL}/project/${pj.id}`,
        lastModified: pj.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  } catch (error) {
    console.error('Error generating sitemap:', error);
  }

  return routes;
}
