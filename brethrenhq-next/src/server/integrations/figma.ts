import { env } from '@/lib/env';
import { db } from '@/server/db';
import { figmaConnection } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { encryptToken, decryptToken } from '@/server/encryption';

export interface FigmaTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  user_id?: string;
}

export interface FigmaMeResponse {
  id: string;
  email: string;
  handle: string;
  img_url: string;
}

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
}

export interface FigmaFileResponse {
  name: string;
  lastModified: string;
  thumbnailUrl: string;
  document: FigmaNode;
}

/**
 * Extracts a Figma fileKey from a standard or design URL.
 * e.g. https://www.figma.com/file/abc123xyz/Project-Name or https://www.figma.com/design/abc123xyz/...
 */
export function extractFigmaFileKey(url: string): string | null {
  const match = url.match(/figma\.com\/(?:file|design)\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

/**
 * Exchanges authorization code for access and refresh tokens.
 */
export async function exchangeFigmaCode(code: string): Promise<FigmaTokenResponse> {
  const params = new URLSearchParams({
    client_id: env.FIGMA_CLIENT_ID || '',
    client_secret: env.FIGMA_CLIENT_SECRET || '',
    redirect_uri: env.FIGMA_REDIRECT_URI || '',
    code,
    grant_type: 'authorization_code',
  });

  const res = await fetch('https://www.figma.com/api/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`FIGMA_OAUTH_ERROR: Failed to exchange code (${res.status}): ${errorText}`);
  }

  return (await res.json()) as FigmaTokenResponse;
}

/**
 * Retrieves the stored and decrypted Figma access token for a member.
 */
export async function getDecryptedFigmaToken(userId: string): Promise<string | null> {
  const conn = await db.query.figmaConnection.findFirst({
    where: eq(figmaConnection.userId, userId),
  });

  if (!conn) return null;

  try {
    return decryptToken(conn.accessTokenEnc);
  } catch (err) {
    console.error('Failed to decrypt Figma token:', err);
    return null;
  }
}

/**
 * Stores newly acquired Figma credentials with AES-256-GCM encryption.
 */
export async function saveFigmaConnection(userId: string, tokens: FigmaTokenResponse) {
  const { encrypted: accessTokenEnc } = encryptToken(tokens.access_token);
  let refreshTokenEnc: string | null = null;
  if (tokens.refresh_token) {
    refreshTokenEnc = encryptToken(tokens.refresh_token).encrypted;
  }

  // Fetch member profile on Figma
  let figmaUser: FigmaMeResponse | null = null;
  try {
    const meRes = await fetch('https://api.figma.com/v1/me', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (meRes.ok) {
      figmaUser = (await meRes.json()) as FigmaMeResponse;
    }
  } catch {
    // Continue if me call fails
  }

  const expiresAt = tokens.expires_in
    ? new Date(Date.now() + tokens.expires_in * 1000)
    : null;

  const existing = await db.query.figmaConnection.findFirst({
    where: eq(figmaConnection.userId, userId),
  });

  if (existing) {
    await db
      .update(figmaConnection)
      .set({
        accessTokenEnc,
        refreshTokenEnc,
        expiresAt,
        figmaUserId: figmaUser?.id || existing.figmaUserId,
        figmaEmail: figmaUser?.email || existing.figmaEmail,
        figmaHandle: figmaUser?.handle || existing.figmaHandle,
        figmaAvatarUrl: figmaUser?.img_url || existing.figmaAvatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(figmaConnection.id, existing.id));
  } else {
    await db.insert(figmaConnection).values({
      id: crypto.randomUUID(),
      userId,
      accessTokenEnc,
      refreshTokenEnc,
      expiresAt,
      figmaUserId: figmaUser?.id || null,
      figmaEmail: figmaUser?.email || null,
      figmaHandle: figmaUser?.handle || null,
      figmaAvatarUrl: figmaUser?.img_url || null,
    });
  }
}

/**
 * Fetches file metadata from Figma API.
 */
export async function fetchFigmaFileDetails(accessToken: string, fileKey: string): Promise<FigmaFileResponse> {
  const res = await fetch(`https://api.figma.com/v1/files/${fileKey}?depth=2`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`FIGMA_FILE_ERROR: Unable to load file from Figma (${res.status})`);
  }

  return (await res.json()) as FigmaFileResponse;
}

/**
 * Requests an exported rendered image of a frame node in Figma.
 */
export async function exportFigmaNodeImage(
  accessToken: string,
  fileKey: string,
  nodeId: string,
): Promise<string | null> {
  const res = await fetch(
    `https://api.figma.com/v1/images/${fileKey}?ids=${encodeURIComponent(nodeId)}&format=png&scale=2`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as { images?: Record<string, string> };
  return data.images?.[nodeId] || null;
}
