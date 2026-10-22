import type { MetadataRoute } from 'next';
import { db } from '@/server/db';
import { profile, project } from '@/server/db/schema';
import { eq, and, isNull } from 'drizzle-orm';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://brethrenhq.xyz';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/brothers`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/projects`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];

  try {
    // Only public profiles
    const publicProfiles = await db
      .select({
        slug: profile.slug,
        updatedAt: profile.updatedAt,
      })
      .from(profile)
      .where(and(eq(profile.isPublic, true), isNull(profile.deletedAt)));

    for (const p of publicProfiles) {
      routes.push({
        url: `${BASE_URL}/profile/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }

    // Only public projects
    const publicProjects = await db
      .select({
        id: project.id,
        updatedAt: project.updatedAt,
      })
      .from(project)
      .where(and(eq(project.isPublic, true), isNull(project.deletedAt)));

    for (const pj of publicProjects) {
      routes.push({
        url: `${BASE_URL}/project/${pj.id}`,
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
