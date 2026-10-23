import { eq, and, sql, desc, isNull } from 'drizzle-orm';
import { db } from './index';
import { project, profile, user } from './schema';
import { toPublicProject, toPublicProfile, Viewer, PublicProject, PublicProfile } from '../privacy';

export interface GetProjectsOptions {
  search?: string;
  projectType?: string;
  technology?: string;
  page?: number;
  pageSize?: number;
  viewer?: Viewer | null;
}

export interface GetBrothersOptions {
  search?: string;
  page?: number;
  pageSize?: number;
  viewer?: Viewer | null;
}

/**
 * Fetches recent public projects for the landing page.
 */
export async function getRecentProjects(limit = 6, viewer?: Viewer | null) {
  try {
    const raw = await db
      .select({
        project,
        owner: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
      })
      .from(project)
      .innerJoin(user, eq(project.ownerId, user.id))
      .where(and(eq(project.isPublic, true), isNull(project.deletedAt)))
      .orderBy(desc(project.createdAt))
      .limit(limit);

    return raw
      .map((row) => {
        const sanitized = toPublicProject(row.project, viewer);
        if (!sanitized) return null;
        return {
          ...sanitized,
          owner: row.owner,
        };
      })
      .filter(
        (p): p is PublicProject & { owner: { id: string; name: string; image: string | null } } =>
          p !== null,
      );
  } catch (error) {
    console.error('getRecentProjects error:', error);
    return [];
  }
}

/**
 * Fetches paginated, filterable projects for /projects.
 */
export async function getPublicProjects(options: GetProjectsOptions = {}) {
  const { search, projectType, technology, page = 1, pageSize = 12, viewer } = options;
  const offset = (page - 1) * pageSize;

  try {
    const conditions = [eq(project.isPublic, true), isNull(project.deletedAt)];

    if (projectType && projectType !== 'all') {
      conditions.push(eq(project.projectType, projectType));
    }

    if (technology) {
      conditions.push(sql`${project.technologies} @> ARRAY[${technology}]::text[]`);
    }

    if (search && search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`;
      conditions.push(
        sql`(lower(${project.title}) LIKE ${term} OR lower(${project.description}) LIKE ${term} OR lower(${project.repoName}) LIKE ${term})`,
      );
    }

    const whereClause = and(...conditions);

    const raw = await db
      .select({
        project,
        owner: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
      })
      .from(project)
      .innerJoin(user, eq(project.ownerId, user.id))
      .where(whereClause)
      .orderBy(desc(project.createdAt))
      .limit(pageSize)
      .offset(offset);

    const totalRes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(project)
      .where(whereClause);

    const total = totalRes[0]?.count || 0;

    const items = raw
      .map((row) => {
        const sanitized = toPublicProject(row.project, viewer);
        if (!sanitized) return null;
        return {
          ...sanitized,
          owner: row.owner,
        };
      })
      .filter(
        (p): p is PublicProject & { owner: { id: string; name: string; image: string | null } } =>
          p !== null,
      );

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  } catch (error) {
    console.error('getPublicProjects error:', error);
    return { items: [], total: 0, page, pageSize, totalPages: 0 };
  }
}

/**
 * Fetches a single project by ID with privacy enforcement.
 */
export async function getProjectById(id: string, viewer?: Viewer | null) {
  try {
    const raw = await db
      .select({
        project,
        owner: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
        ownerProfile: {
          slug: profile.slug,
          displayName: profile.displayName,
          roleTitle: profile.roleTitle,
        },
      })
      .from(project)
      .innerJoin(user, eq(project.ownerId, user.id))
      .leftJoin(profile, eq(user.id, profile.userId))
      .where(and(eq(project.id, id), isNull(project.deletedAt)))
      .limit(1);

    if (raw.length === 0) return null;

    const row = raw[0];
    const sanitized = toPublicProject(row.project, viewer);
    if (!sanitized) return null;

    return {
      ...sanitized,
      owner: row.owner,
      ownerProfile: row.ownerProfile,
    };
  } catch (error) {
    console.error('getProjectById error:', error);
    return null;
  }
}

/**
 * Fetches paginated directory of members for /brothers.
 */
export async function getBrothers(options: GetBrothersOptions = {}) {
  const { search, page = 1, pageSize = 20, viewer } = options;
  const offset = (page - 1) * pageSize;

  try {
    const conditions = [eq(profile.isPublic, true), isNull(profile.deletedAt)];

    if (search && search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`;
      conditions.push(
        sql`(lower(${profile.displayName}) LIKE ${term} OR lower(${profile.roleTitle}) LIKE ${term} OR lower(${profile.location}) LIKE ${term} OR lower(${profile.slug}) LIKE ${term})`,
      );
    }

    const whereClause = and(...conditions);

    const raw = await db
      .select({
        profile,
        user: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
      })
      .from(profile)
      .innerJoin(user, eq(profile.userId, user.id))
      .where(whereClause)
      .orderBy(desc(profile.createdAt))
      .limit(pageSize)
      .offset(offset);

    const totalRes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(profile)
      .where(whereClause);

    const total = totalRes[0]?.count || 0;

    const items = raw
      .map((row) => {
        const sanitized = toPublicProfile(row.profile, viewer);
        if (!sanitized) return null;
        return {
          ...sanitized,
          user: row.user,
        };
      })
      .filter(
        (p): p is PublicProfile & { user: { id: string; name: string; image: string | null } } =>
          p !== null,
      );

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  } catch (error) {
    console.error('getBrothers error:', error);
    return { items: [], total: 0, page, pageSize, totalPages: 0 };
  }
}

/**
 * Fetches a member's profile by slug along with their public projects.
 */
export async function getProfileBySlug(slug: string, viewer?: Viewer | null) {
  try {
    const normalizedSlug = slug.toLowerCase();
    const raw = await db
      .select({
        profile,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        },
      })
      .from(profile)
      .innerJoin(user, eq(profile.userId, user.id))
      .where(and(eq(profile.slug, normalizedSlug), isNull(profile.deletedAt)))
      .limit(1);

    if (raw.length === 0) return null;

    const row = raw[0];
    const sanitizedProfile = toPublicProfile(row.profile, viewer);
    if (!sanitizedProfile) return null;

    // Fetch projects belonging to this user
    const isOwner = Boolean(viewer?.userId && viewer.userId === row.user.id);
    const isAdmin = Boolean(viewer?.role === 'admin');

    const projectConditions = [
      eq(project.ownerId, row.user.id),
      isNull(project.deletedAt),
    ];

    if (!isOwner && !isAdmin) {
      projectConditions.push(eq(project.isPublic, true));
    }

    const rawProjects = await db
      .select()
      .from(project)
      .where(and(...projectConditions))
      .orderBy(desc(project.createdAt));

    const sanitizedProjects = rawProjects
      .map((p) => toPublicProject(p, viewer))
      .filter((p): p is PublicProject => p !== null);

    return {
      profile: sanitizedProfile,
      user: {
        id: row.user.id,
        name: row.user.name,
        image: row.user.image,
      },
      projects: sanitizedProjects,
      isOwner,
      isAdmin,
    };
  } catch (error) {
    console.error('getProfileBySlug error:', error);
    return null;
  }
}

/**
 * Fetches other public projects from the same member for internal linking.
 */
export async function getMoreProjectsFromMember(
  ownerId: string,
  excludeProjectId: string,
  limit = 3,
  viewer?: Viewer | null,
) {
  try {
    const raw = await db
      .select({
        project,
        owner: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
        ownerProfile: {
          slug: profile.slug,
          displayName: profile.displayName,
          roleTitle: profile.roleTitle,
        },
      })
      .from(project)
      .innerJoin(user, eq(project.ownerId, user.id))
      .leftJoin(profile, eq(user.id, profile.userId))
      .where(
        and(
          eq(project.ownerId, ownerId),
          eq(project.isPublic, true),
          sql`${project.id} != ${excludeProjectId}`,
          isNull(project.deletedAt),
        ),
      )
      .orderBy(desc(project.createdAt))
      .limit(limit);

    return raw
      .map((row) => {
        const sanitized = toPublicProject(row.project, viewer);
        if (!sanitized) return null;
        return {
          ...sanitized,
          owner: row.owner,
          ownerProfile: row.ownerProfile,
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);
  } catch (error) {
    console.error('getMoreProjectsFromMember error:', error);
    return [];
  }
}
