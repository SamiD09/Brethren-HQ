'use server';

import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { figmaConnection, project, profile, auditLog } from '@/server/db/schema';
import { requireSession } from '@/server/authorization';
import { checkRateLimit } from '@/server/rate-limiter';
import {
  extractFigmaFileKey,
  getDecryptedFigmaToken,
  fetchFigmaFileDetails,
  exportFigmaNodeImage,
} from '@/server/integrations/figma';
import { ActionResponse } from './profile';

export interface FigmaStatusResult {
  connected: boolean;
  figmaHandle?: string | null;
  figmaEmail?: string | null;
  figmaAvatarUrl?: string | null;
}

export interface ValidatedFigmaFileResult {
  fileKey: string;
  fileName: string;
  thumbnailUrl: string;
  frames: Array<{ id: string; name: string }>;
}

/**
 * Checks if the member has connected their Figma account.
 */
export async function getFigmaStatusAction(): Promise<ActionResponse<FigmaStatusResult>> {
  try {
    const session = await requireSession();

    const conn = await db.query.figmaConnection.findFirst({
      where: eq(figmaConnection.userId, session.user.id),
    });

    if (!conn) {
      return { success: true, data: { connected: false } };
    }

    return {
      success: true,
      data: {
        connected: true,
        figmaHandle: conn.figmaHandle,
        figmaEmail: conn.figmaEmail,
        figmaAvatarUrl: conn.figmaAvatarUrl,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to query Figma status.',
    };
  }
}

/**
 * Validates a pasted Figma file URL using the member's connected token.
 */
export async function validateFigmaUrlAction(
  url: string,
): Promise<ActionResponse<ValidatedFigmaFileResult>> {
  try {
    const session = await requireSession();

    const rl = checkRateLimit(`figma:validate:${session.user.id}`, 20, 60);
    if (!rl.success) {
      return { success: false, error: 'Rate limit exceeded. Please wait a moment.' };
    }

    const fileKey = extractFigmaFileKey(url);
    if (!fileKey) {
      return {
        success: false,
        error: 'Invalid Figma URL. Expected format: https://www.figma.com/design/:key/...',
      };
    }

    const token = await getDecryptedFigmaToken(session.user.id);
    if (!token) {
      return {
        success: false,
        error: 'Please connect your Figma account first before validating files.',
      };
    }

    const fileData = await fetchFigmaFileDetails(token, fileKey);

    // Extract top-level frames from document pages
    const frames: Array<{ id: string; name: string }> = [];
    if (fileData.document && fileData.document.children) {
      for (const page of fileData.document.children) {
        if (page.children) {
          for (const frame of page.children) {
            if (frame.type === 'FRAME' || frame.type === 'COMPONENT') {
              frames.push({ id: frame.id, name: frame.name });
              if (frames.length >= 10) break;
            }
          }
        }
        if (frames.length >= 10) break;
      }
    }

    return {
      success: true,
      data: {
        fileKey,
        fileName: fileData.name,
        thumbnailUrl: fileData.thumbnailUrl,
        frames,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to validate Figma file.',
    };
  }
}

export interface ImportFigmaProjectInput {
  fileKey: string;
  figmaUrl: string;
  title: string;
  description?: string;
  technologies: string[];
  selectedFrameId?: string;
  isPublic: boolean;
}

/**
 * Imports a validated Figma file or frame as a project entry.
 */
export async function importFigmaProjectAction(
  input: ImportFigmaProjectInput,
): Promise<ActionResponse<{ id: string }>> {
  try {
    const session = await requireSession();

    const rl = checkRateLimit(`figma:import:${session.user.id}`, 15, 3600);
    if (!rl.success) {
      return { success: false, error: 'Rate limit exceeded. Please wait.' };
    }

    const token = await getDecryptedFigmaToken(session.user.id);
    let ogImageUrl: string | null = null;

    if (token && input.selectedFrameId) {
      ogImageUrl = await exportFigmaNodeImage(token, input.fileKey, input.selectedFrameId);
    }

    const newId = crypto.randomUUID();

    await db.insert(project).values({
      id: newId,
      ownerId: session.user.id,
      source: 'figma',
      projectType: 'design',
      title: input.title,
      description: input.description || '',
      demoUrl: input.figmaUrl,
      ogImageUrl: ogImageUrl || null,
      technologies: input.technologies,
      isPublic: input.isPublic,
    });

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: session.user.id,
      action: 'figma.import_project',
      targetType: 'project',
      targetId: newId,
      metadata: {
        fileKey: input.fileKey,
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
    console.error('importFigmaProjectAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to import Figma project.',
    };
  }
}

/**
 * Disconnects the member's Figma account.
 */
export async function disconnectFigmaAction(): Promise<ActionResponse> {
  try {
    const session = await requireSession();

    await db
      .delete(figmaConnection)
      .where(eq(figmaConnection.userId, session.user.id));

    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: session.user.id,
      action: 'figma.disconnect',
      targetType: 'figma_connection',
      targetId: session.user.id,
      metadata: {},
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to disconnect Figma.',
    };
  }
}
