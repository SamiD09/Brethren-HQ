'use server';

import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import {
  user,
  session as sessionTable,
  account as accountTable,
  profile,
  project,
  figmaConnection,
  figmaFile,
  auditLog,
  authorizedEmail,
} from '@/server/db/schema';
import { requireSession } from '@/server/authorization';
import { rateLimitDataExport } from '@/server/rate-limiter';
import { CURRENT_TERMS_VERSION } from '@/lib/constants';
import { ActionResponse } from './profile';

export interface UserDataExport {
  exportGeneratedAt: string;
  version: string;
  notice: string;
  account: {
    id: string;
    name: string;
    email: string;
    role: string;
    termsVersion: string | null;
    termsAcceptedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  };
  profile: {
    id: string;
    slug: string;
    displayName: string | null;
    bio: string | null;
    roleTitle: string | null;
    skills: string[];
    avatarUrl: string | null;
    location: string | null;
    locationPublic: boolean;
    githubUrl: string | null;
    githubPublic: boolean;
    portfolioUrl: string | null;
    portfolioPublic: boolean;
    twitterUrl: string | null;
    twitterPublic: boolean;
    linkedinUrl: string | null;
    linkedinPublic: boolean;
    whatsappNumber: string | null;
    whatsappPublic: boolean;
    contactEmail: string | null;
    contactEmailPublic: boolean;
    isPublic: boolean;
    showProjects: boolean;
    theme: string | null;
    createdAt: Date | string | null;
    updatedAt: Date | string | null;
  } | null;
  projects: Array<{
    id: string;
    source: string;
    projectType: string;
    title: string;
    description: string | null;
    repoName: string | null;
    repoUrl: string | null;
    demoUrl: string | null;
    ogImageUrl: string | null;
    technologies: string[];
    isPublic: boolean;
    createdAt: Date | string;
    updatedAt: Date | string | null;
  }>;
  figmaFiles: Array<{
    fileKey: string;
    fileName: string;
    thumbnailUrl: string | null;
    pagesCount: number | null;
    componentsCount: number | null;
    lastModified: Date | null;
    createdAt: Date;
  }>;
  auditEvents: Array<{
    id: string;
    action: string;
    targetType: string;
    createdAt: Date;
  }>;
}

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
 * Generates a complete GDPR/privacy data export for the authenticated member.
 * Strictly omits all encrypted tokens, secrets, and other members' private information.
 */
export async function exportUserDataAction(): Promise<{
  success: boolean;
  data?: UserDataExport;
  error?: string;
}> {
  try {
    const currentSession = await requireSession();
    const userId = currentSession.user.id;

    // Rate limit exports to prevent server resource abuse
    const rateCheck = rateLimitDataExport(userId);
    if (!rateCheck.success) {
      return {
        success: false,
        error: `Export rate limit exceeded. Please wait ${rateCheck.resetSeconds} seconds before requesting another export.`,
      };
    }

    // 1. Fetch User Record
    const userRecords = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        termsVersion: user.termsVersion,
        termsAcceptedAt: user.termsAcceptedAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    const userRecord = userRecords[0];
    if (!userRecord) {
      return { success: false, error: 'User record not found.' };
    }

    // 2. Fetch Profile Record
    const profileRecords = await db
      .select()
      .from(profile)
      .where(eq(profile.userId, userId))
      .limit(1);
    const profileRecord = profileRecords[0] || null;

    // 3. Fetch User Projects (including private drafts)
    const projectRecords = await db
      .select({
        id: project.id,
        source: project.source,
        projectType: project.projectType,
        title: project.title,
        description: project.description,
        repoName: project.repoName,
        repoUrl: project.repoUrl,
        demoUrl: project.demoUrl,
        ogImageUrl: project.ogImageUrl,
        technologies: project.technologies,
        isPublic: project.isPublic,
        searchIndexable: project.searchIndexable,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      })
      .from(project)
      .where(eq(project.ownerId, userId));

    // 4. Fetch Figma Files (metadata only, NO tokens)
    const figmaFileRecords = await db
      .select({
        fileKey: figmaFile.fileKey,
        fileName: figmaFile.fileName,
        thumbnailUrl: figmaFile.thumbnailUrl,
        pagesCount: figmaFile.pagesCount,
        componentsCount: figmaFile.componentsCount,
        lastModified: figmaFile.lastModified,
        createdAt: figmaFile.createdAt,
      })
      .from(figmaFile)
      .where(eq(figmaFile.ownerId, userId));

    // 5. Fetch Audit Trail (actions initiated by this user)
    const auditRecords = await db
      .select({
        id: auditLog.id,
        action: auditLog.action,
        targetType: auditLog.targetType,
        createdAt: auditLog.createdAt,
      })
      .from(auditLog)
      .where(eq(auditLog.actorId, userId))
      .limit(100);

    // Audit log the export event itself
    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: userId,
      action: 'account.data_exported',
      targetType: 'user',
      targetId: userId,
      metadata: {
        exportedAt: new Date().toISOString(),
      },
    });

    const exportPayload: UserDataExport = {
      exportGeneratedAt: new Date().toISOString(),
      version: CURRENT_TERMS_VERSION,
      notice:
        'This file contains your personal data stored by BrethrenHQ. For security reasons, authentication tokens and passwords are not included in data exports.',
      account: userRecord,
      profile: profileRecord,
      projects: projectRecords,
      figmaFiles: figmaFileRecords,
      auditEvents: auditRecords,
    };

    return {
      success: true,
      data: exportPayload,
    };
  } catch (error) {
    console.error('exportUserDataAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to export data.',
    };
  }
}

/**
 * Records member acceptance of the Terms of Use and Privacy Policy.
 */
export async function acceptTermsAction(
  version: string = CURRENT_TERMS_VERSION
): Promise<ActionResponse> {
  try {
    const currentSession = await requireSession();
    const userId = currentSession.user.id;
    const now = new Date();

    await db
      .update(user)
      .set({
        termsVersion: version,
        termsAcceptedAt: now,
        updatedAt: now,
      })
      .where(eq(user.id, userId));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: userId,
      action: 'terms.accepted',
      targetType: 'user',
      targetId: userId,
      metadata: {
        version,
        acceptedAt: now.toISOString(),
      },
    });

    return { success: true };
  } catch (error) {
    console.error('acceptTermsAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to record terms acceptance.',
    };
  }
}

/**
 * Checks whether the current user has accepted the latest terms version.
 */
export async function getTermsAcceptanceStatusAction(): Promise<{
  needsAcceptance: boolean;
  currentVersion: string;
  acceptedVersion: string | null;
}> {
  try {
    const currentSession = await requireSession();
    const records = await db
      .select({
        termsVersion: user.termsVersion,
        termsAcceptedAt: user.termsAcceptedAt,
      })
      .from(user)
      .where(eq(user.id, currentSession.user.id))
      .limit(1);

    const userRecord = records[0];
    if (!userRecord || !userRecord.termsAcceptedAt) {
      return {
        needsAcceptance: true,
        currentVersion: CURRENT_TERMS_VERSION,
        acceptedVersion: null,
      };
    }

    const needsAcceptance = userRecord.termsVersion !== CURRENT_TERMS_VERSION;
    return {
      needsAcceptance,
      currentVersion: CURRENT_TERMS_VERSION,
      acceptedVersion: userRecord.termsVersion,
    };
  } catch {
    return {
      needsAcceptance: false,
      currentVersion: CURRENT_TERMS_VERSION,
      acceptedVersion: null,
    };
  }
}

/**
 * Permanently deletes the current member's account, profile, projects, tokens, and sessions.
 * Security audit logs are anonymized (actorId set to null) for forensic defense.
 */
export async function deleteAccountAction(): Promise<ActionResponse> {
  try {
    const currentSession = await requireSession();
    const userId = currentSession.user.id;
    const userEmail = currentSession.user.email;

    // Log the account deletion before removing records
    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: userId,
      action: 'account.delete',
      targetType: 'user',
      targetId: userId,
      metadata: {
        timestamp: new Date().toISOString(),
        anonymized: true,
      },
    });

    // Anonymize historical audit logs by clearing actorId
    await db
      .update(auditLog)
      .set({ actorId: null })
      .where(eq(auditLog.actorId, userId));

    // Cascading deletion across all tables
    await db.transaction(async (tx) => {
      await tx.delete(figmaFile).where(eq(figmaFile.ownerId, userId));
      await tx.delete(figmaConnection).where(eq(figmaConnection.userId, userId));
      await tx.delete(project).where(eq(project.ownerId, userId));
      await tx.delete(profile).where(eq(profile.userId, userId));
      await tx.delete(sessionTable).where(eq(sessionTable.userId, userId));
      await tx.delete(accountTable).where(eq(accountTable.userId, userId));
      await tx.delete(user).where(eq(user.id, userId));

      // Mark or remove whitelist record
      await tx
        .update(authorizedEmail)
        .set({ status: 'revoked', notes: 'Account voluntarily deleted by user' })
        .where(eq(authorizedEmail.email, userEmail.toLowerCase().trim()));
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
