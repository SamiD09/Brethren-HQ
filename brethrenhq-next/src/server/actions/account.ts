'use server';

import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { user, session as sessionTable, profile, project, figmaConnection, figmaFile, auditLog } from '@/server/db/schema';
import { requireSession } from '@/server/authorization';
import { ActionResponse } from './profile';

/**
 * Revokes all active sessions for the current user across all devices.
 */
export async function signOutAllSessionsAction(): Promise<ActionResponse> {
  try {
    const currentSession = await requireSession();

    await db
      .delete(sessionTable)
      .where(eq(sessionTable.userId, currentSession.user.id));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: currentSession.user.id,
      action: 'account.revoke_all_sessions',
      targetType: 'user',
      targetId: currentSession.user.id,
      metadata: {
        email: currentSession.user.email,
      },
    });

    return { success: true };
  } catch (error) {
    console.error('signOutAllSessionsAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to revoke sessions.',
    };
  }
}

/**
 * Permanently deletes the current member's account and all associated assets.
 */
export async function deleteAccountAction(): Promise<ActionResponse> {
  try {
    const currentSession = await requireSession();
    const userId = currentSession.user.id;

    // Log the account deletion
    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: userId,
      action: 'account.delete',
      targetType: 'user',
      targetId: userId,
      metadata: {
        email: currentSession.user.email,
        name: currentSession.user.name,
      },
    });

    // Cascading deletion in transaction
    await db.transaction(async (tx) => {
      await tx.delete(figmaFile).where(eq(figmaFile.ownerId, userId));
      await tx.delete(figmaConnection).where(eq(figmaConnection.userId, userId));
      await tx.delete(project).where(eq(project.ownerId, userId));
      await tx.delete(profile).where(eq(profile.userId, userId));
      await tx.delete(sessionTable).where(eq(sessionTable.userId, userId));
      await tx.delete(user).where(eq(user.id, userId));
    });

    return { success: true };
  } catch (error) {
    console.error('deleteAccountAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete account.',
    };
  }
}
