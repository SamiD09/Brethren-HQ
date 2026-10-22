'use server';

import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { eq, and } from 'drizzle-orm';
import { db } from '@/server/db';
import { account, project, profile, auditLog } from '@/server/db/schema';
import { requireSession } from '@/server/authorization';
import { checkRateLimit } from '@/server/rate-limiter';
import { fetchUserGitHubRepos, GitHubRepository } from '@/server/integrations/github';
import { ActionResponse } from './profile';

export type { GitHubRepository };

export interface GitHubStatusResult {
  connected: boolean;
  username?: string | null;
  repos?: GitHubRepository[];
  error?: string;
}

/**
 * Checks GitHub connection status and returns repos if connected.
 */
export async function getGitHubStatusAction(): Promise<ActionResponse<GitHubStatusResult>> {
  try {
    const session = await requireSession();

    const ghAccount = await db.query.account.findFirst({
      where: and(eq(account.userId, session.user.id), eq(account.providerId, 'github')),
    });

    if (!ghAccount || !ghAccount.accessToken) {
      return {
        success: true,
        data: { connected: false },
      };
    }

    try {
      const repos = await fetchUserGitHubRepos(ghAccount.accessToken);
      return {
        success: true,
        data: {
          connected: true,
          repos,
        },
      };
    } catch (err) {
      if (err instanceof Error && err.message.includes('GITHUB_TOKEN_EXPIRED')) {
        return {
          success: true,
          data: {
            connected: false,
            error: 'GitHub token expired. Please reconnect your account.',
          },
        };
      }
      throw err;
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to query GitHub status.',
    };
  }
}

export interface ImportGitHubRepoInput {
  repoId: number;
  repoName: string;
  repoUrl: string;
  title: string;
  description?: string;
  demoUrl?: string;
  technologies: string[];
  isPublic: boolean;
}

/**
 * Imports a GitHub repository as a catalogued project.
 */
export async function importGitHubRepoAction(
  input: ImportGitHubRepoInput,
): Promise<ActionResponse<{ id: string }>> {
  try {
    const session = await requireSession();

    const rl = checkRateLimit(`github:import:${session.user.id}`, 15, 3600);
    if (!rl.success) {
      return { success: false, error: 'Rate limit exceeded. Please try again later.' };
    }

    if (!input.title || !input.repoUrl || !input.repoName) {
      return { success: false, error: 'Missing required repository details.' };
    }

    const newId = crypto.randomUUID();

    await db.insert(project).values({
      id: newId,
      ownerId: session.user.id,
      source: 'github',
      projectType: 'web',
      title: input.title,
      description: input.description || '',
      repoName: input.repoName,
      repoUrl: input.repoUrl,
      repoId: input.repoId,
      demoUrl: input.demoUrl || null,
      technologies: input.technologies,
      isPublic: input.isPublic,
    });

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: session.user.id,
      action: 'github.import_project',
      targetType: 'project',
      targetId: newId,
      metadata: {
        repoName: input.repoName,
        title: input.title,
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
    console.error('importGitHubRepoAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to import repository.',
    };
  }
}

/**
 * Disconnects GitHub by removing the account row from Better Auth's account table.
 */
export async function disconnectGitHubAction(): Promise<ActionResponse> {
  try {
    const session = await requireSession();

    await db
      .delete(account)
      .where(and(eq(account.userId, session.user.id), eq(account.providerId, 'github')));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: session.user.id,
      action: 'github.disconnect',
      targetType: 'account',
      targetId: session.user.id,
      metadata: {},
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to disconnect GitHub.',
    };
  }
}
