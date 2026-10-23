'use server';

import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { eq, and, isNull } from 'drizzle-orm';
import { db } from '@/server/db';
import { project, profile, auditLog } from '@/server/db/schema';
import { requireSession, requireOwner } from '@/server/authorization';
import { checkRateLimit } from '@/server/rate-limiter';
import { projectSchema, ProjectInput } from '@/lib/validations';
import { safeFetch } from '@/server/safe-fetch';
import { ActionResponse } from './profile';

/**
 * Creates a new project entry in the collective catalogue.
 */
export async function createProjectAction(
  rawInput: ProjectInput,
): Promise<ActionResponse<{ id: string }>> {
  try {
    const session = await requireSession();

    // Rate limiting: 15 project creations per 3600 seconds
    const rl = checkRateLimit(`action:project:create:${session.user.id}`, 15, 3600);
    if (!rl.success) {
      return { success: false, error: 'Creation rate limit exceeded. Please try again later.' };
    }

    const parseResult = projectSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return {
        success: false,
        error: 'Validation failed. Please verify your fields.',
        fieldErrors: parseResult.error.flatten().fieldErrors,
      };
    }

    const data = parseResult.data;

    // Validate demoUrl via safeFetch if provided to prevent internal SSRF pointers
    if (data.demoUrl) {
      try {
        await safeFetch(data.demoUrl, { timeoutMs: 5000, maxSizeBytes: 1024 * 1024 });
      } catch (err) {
        if (err instanceof Error && err.message.includes('SSRF_BLOCKED')) {
          return {
            success: false,
            error: 'The live demo URL resolves to a restricted or private address.',
          };
        }
      }
    }

    const newId = crypto.randomUUID();

    await db.insert(project).values({
      id: newId,
      ownerId: session.user.id,
      source: data.source,
      projectType: data.projectType,
      title: data.title,
      description: data.description,
      repoName: data.repoName || null,
      repoUrl: data.repoUrl || null,
      repoId: data.repoId || null,
      demoUrl: data.demoUrl || null,
      ogImageUrl: data.ogImageUrl || null,
      technologies: data.technologies,
      isPublic: data.isPublic,
      searchIndexable: data.searchIndexable,
    });

    // Record audit log
    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: session.user.id,
      action: 'project.create',
      targetType: 'project',
      targetId: newId,
      metadata: {
        title: data.title,
        projectType: data.projectType,
        source: data.source,
        isPublic: data.isPublic,
      },
    });

    const userProfile = await db.query.profile.findFirst({
      where: eq(profile.userId, session.user.id),
    });

    revalidatePath('/projects');
    revalidatePath('/');
    if (userProfile) {
      revalidatePath(`/profile/${userProfile.slug}`);
    }

    return { success: true, data: { id: newId } };
  } catch (error) {
    console.error('createProjectAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create project.',
    };
  }
}

/**
 * Updates an existing project entry.
 */
export async function updateProjectAction(
  projectId: string,
  rawInput: ProjectInput,
): Promise<ActionResponse<{ id: string }>> {
  try {
    const existing = await db.query.project.findFirst({
      where: and(eq(project.id, projectId), isNull(project.deletedAt)),
    });

    if (!existing) {
      return { success: false, error: 'Project not found.' };
    }

    // Authorization check: must be owner or admin
    const authInfo = await requireOwner(existing.ownerId);

    // Rate limit: 30 updates per 60 seconds
    const rl = checkRateLimit(`action:project:update:${authInfo.user.id}`, 30, 60);
    if (!rl.success) {
      return { success: false, error: 'Too many updates. Please wait a moment.' };
    }

    const parseResult = projectSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return {
        success: false,
        error: 'Validation failed.',
        fieldErrors: parseResult.error.flatten().fieldErrors,
      };
    }

    const data = parseResult.data;

    // Validate demoUrl via safeFetch if changed and provided
    if (data.demoUrl && data.demoUrl !== existing.demoUrl) {
      try {
        await safeFetch(data.demoUrl, { timeoutMs: 5000, maxSizeBytes: 1024 * 1024 });
      } catch (err) {
        if (err instanceof Error && err.message.includes('SSRF_BLOCKED')) {
          return {
            success: false,
            error: 'The live demo URL resolves to a restricted or private address.',
          };
        }
      }
    }

    await db
      .update(project)
      .set({
        title: data.title,
        projectType: data.projectType,
        source: data.source,
        description: data.description,
        repoName: data.repoName || null,
        repoUrl: data.repoUrl || null,
        repoId: data.repoId || null,
        demoUrl: data.demoUrl || null,
        ogImageUrl: data.ogImageUrl || null,
        technologies: data.technologies,
        isPublic: data.isPublic,
        searchIndexable: data.searchIndexable,
        updatedAt: new Date(),
      })
      .where(eq(project.id, projectId));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: authInfo.user.id,
      action: 'project.update',
      targetType: 'project',
      targetId: projectId,
      metadata: {
        title: data.title,
        isPublic: data.isPublic,
      },
    });

    const userProfile = await db.query.profile.findFirst({
      where: eq(profile.userId, existing.ownerId),
    });

    revalidatePath(`/project/${projectId}`);
    revalidatePath('/projects');
    revalidatePath('/');
    if (userProfile) {
      revalidatePath(`/profile/${userProfile.slug}`);
    }

    return { success: true, data: { id: projectId } };
  } catch (error) {
    console.error('updateProjectAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update project.',
    };
  }
}

/**
 * Soft deletes a project (marks deletedAt timestamp).
 */
export async function deleteProjectAction(projectId: string): Promise<ActionResponse> {
  try {
    const existing = await db.query.project.findFirst({
      where: and(eq(project.id, projectId), isNull(project.deletedAt)),
    });

    if (!existing) {
      return { success: false, error: 'Project not found.' };
    }

    const authInfo = await requireOwner(existing.ownerId);

    await db
      .update(project)
      .set({ deletedAt: new Date() })
      .where(eq(project.id, projectId));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: authInfo.user.id,
      action: 'project.delete',
      targetType: 'project',
      targetId: projectId,
      metadata: {
        title: existing.title,
      },
    });

    const userProfile = await db.query.profile.findFirst({
      where: eq(profile.userId, existing.ownerId),
    });

    revalidatePath('/projects');
    revalidatePath('/');
    if (userProfile) {
      revalidatePath(`/profile/${userProfile.slug}`);
    }

    return { success: true };
  } catch (error) {
    console.error('deleteProjectAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete project.',
    };
  }
}
