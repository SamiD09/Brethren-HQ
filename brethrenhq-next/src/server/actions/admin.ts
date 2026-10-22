'use server';

import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { eq, desc, isNull, count } from 'drizzle-orm';
import { db } from '@/server/db';
import { authorizedEmail, user, project, profile, auditLog } from '@/server/db/schema';
import { requireAdmin } from '@/server/authorization';
import { inviteCreateSchema, bulkInviteSchema } from '@/lib/validations';
import { ActionResponse } from './profile';

/**
 * Adds a single authorized email to the invite whitelist.
 */
export async function addAuthorizedEmailAction(
  email: string,
  notes?: string,
): Promise<ActionResponse> {
  try {
    const adminSession = await requireAdmin();

    const parseResult = inviteCreateSchema.safeParse({ email, notes });
    if (!parseResult.success) {
      return { success: false, error: 'Please provide a valid email address.' };
    }

    const cleanEmail = parseResult.data.email;

    const existing = await db.query.authorizedEmail.findFirst({
      where: eq(authorizedEmail.email, cleanEmail),
    });

    if (existing) {
      return { success: false, error: 'This email is already on the authorized whitelist.' };
    }

    await db.insert(authorizedEmail).values({
      id: crypto.randomUUID(),
      email: cleanEmail,
      notes: parseResult.data.notes || null,
      invitedBy: adminSession.user.id,
      status: 'active',
    });

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: adminSession.user.id,
      action: 'admin.whitelist_add',
      targetType: 'authorized_email',
      targetId: cleanEmail,
      metadata: { notes: parseResult.data.notes },
    });

    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('addAuthorizedEmailAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to authorize email.',
    };
  }
}

/**
 * Bulk authorizes a batch of emails.
 */
export async function bulkAddAuthorizedEmailsAction(
  emailsText: string,
  defaultNotes?: string,
): Promise<ActionResponse<{ addedCount: number; skippedCount: number }>> {
  try {
    const adminSession = await requireAdmin();

    const parseResult = bulkInviteSchema.safeParse({ emailsText, defaultNotes });
    if (!parseResult.success) {
      return { success: false, error: 'Please provide email addresses to authorize.' };
    }

    // Split on commas, newlines, semicolons, and spaces
    const candidates = emailsText
      .split(/[\r\n,;\s]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.length > 0 && e.includes('@'));

    const uniqueCandidates = Array.from(new Set(candidates));

    let addedCount = 0;
    let skippedCount = 0;

    for (const email of uniqueCandidates) {
      const emailCheck = inviteCreateSchema.safeParse({ email });
      if (!emailCheck.success) {
        skippedCount++;
        continue;
      }

      const existing = await db.query.authorizedEmail.findFirst({
        where: eq(authorizedEmail.email, email),
      });

      if (existing) {
        skippedCount++;
        continue;
      }

      await db.insert(authorizedEmail).values({
        id: crypto.randomUUID(),
        email,
        notes: defaultNotes || 'Bulk authorization',
        invitedBy: adminSession.user.id,
        status: 'active',
      });

      addedCount++;
    }

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: adminSession.user.id,
      action: 'admin.whitelist_bulk_add',
      targetType: 'authorized_email',
      metadata: { addedCount, skippedCount },
    });

    revalidatePath('/admin');
    return { success: true, data: { addedCount, skippedCount } };
  } catch (error) {
    console.error('bulkAddAuthorizedEmailsAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to process bulk authorization.',
    };
  }
}

/**
 * Revokes an email from the authorized whitelist.
 */
export async function revokeAuthorizedEmailAction(email: string): Promise<ActionResponse> {
  try {
    const adminSession = await requireAdmin();
    const cleanEmail = email.trim().toLowerCase();

    await db
      .delete(authorizedEmail)
      .where(eq(authorizedEmail.email, cleanEmail));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: adminSession.user.id,
      action: 'admin.whitelist_revoke',
      targetType: 'authorized_email',
      targetId: cleanEmail,
      metadata: {},
    });

    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to revoke email.',
    };
  }
}

/**
 * Toggles a user's role between 'admin' and 'member'.
 */
export async function toggleUserRoleAction(
  targetUserId: string,
  newRole: 'admin' | 'member',
): Promise<ActionResponse> {
  try {
    const adminSession = await requireAdmin();

    if (targetUserId === adminSession.user.id && newRole !== 'admin') {
      return { success: false, error: 'You cannot demote yourself from the admin role.' };
    }

    // Ensure at least one admin remains
    if (newRole === 'member') {
      const adminCountRes = await db
        .select({ count: count() })
        .from(user)
        .where(eq(user.role, 'admin'));

      if ((adminCountRes[0]?.count || 0) <= 1) {
        return { success: false, error: 'Cannot demote the last remaining administrator.' };
      }
    }

    await db
      .update(user)
      .set({ role: newRole, updatedAt: new Date() })
      .where(eq(user.id, targetUserId));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: adminSession.user.id,
      action: 'admin.user_role_change',
      targetType: 'user',
      targetId: targetUserId,
      metadata: { newRole },
    });

    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update user role.',
    };
  }
}

/**
 * Admin action to toggle public visibility on any project.
 */
export async function toggleProjectVisibilityAction(
  projectId: string,
  isPublic: boolean,
): Promise<ActionResponse> {
  try {
    const adminSession = await requireAdmin();

    await db
      .update(project)
      .set({ isPublic, updatedAt: new Date() })
      .where(eq(project.id, projectId));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: adminSession.user.id,
      action: 'admin.project_visibility_toggle',
      targetType: 'project',
      targetId: projectId,
      metadata: { isPublic },
    });

    revalidatePath('/projects');
    revalidatePath(`/project/${projectId}`);
    revalidatePath('/admin');

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to toggle project visibility.',
    };
  }
}

/**
 * Admin action to permanently delete an inappropriate project.
 */
export async function deleteProjectAdminAction(projectId: string): Promise<ActionResponse> {
  try {
    const adminSession = await requireAdmin();

    await db
      .update(project)
      .set({ deletedAt: new Date() })
      .where(eq(project.id, projectId));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: adminSession.user.id,
      action: 'admin.project_delete',
      targetType: 'project',
      targetId: projectId,
      metadata: {},
    });

    revalidatePath('/projects');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete project.',
    };
  }
}

/**
 * Fetches all admin data in one query orchestration.
 */
export async function getAdminConsoleData() {
  await requireAdmin();

  // 1. Whitelist entries
  const whitelist = await db
    .select()
    .from(authorizedEmail)
    .orderBy(desc(authorizedEmail.createdAt));

  // 2. Members list with profile info
  const members = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image,
      createdAt: user.createdAt,
      slug: profile.slug,
      displayName: profile.displayName,
      isPublic: profile.isPublic,
    })
    .from(user)
    .leftJoin(profile, eq(user.id, profile.userId))
    .orderBy(desc(user.createdAt));

  // 3. All projects (including private drafts)
  const projects = await db
    .select({
      id: project.id,
      title: project.title,
      projectType: project.projectType,
      source: project.source,
      isPublic: project.isPublic,
      createdAt: project.createdAt,
      ownerId: project.ownerId,
      ownerName: user.name,
    })
    .from(project)
    .innerJoin(user, eq(project.ownerId, user.id))
    .where(isNull(project.deletedAt))
    .orderBy(desc(project.createdAt));

  // 4. Recent audit logs
  const auditLogs = await db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      targetType: auditLog.targetType,
      targetId: auditLog.targetId,
      metadata: auditLog.metadata,
      createdAt: auditLog.createdAt,
      actorName: user.name,
      actorEmail: user.email,
    })
    .from(auditLog)
    .leftJoin(user, eq(auditLog.actorId, user.id))
    .orderBy(desc(auditLog.createdAt))
    .limit(50);

  return {
    whitelist,
    members,
    projects,
    auditLogs,
  };
}
