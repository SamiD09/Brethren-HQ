import { headers } from 'next/headers';
import { auth } from './auth';

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 401) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
  }
}

/**
 * Requires an active, authenticated Better Auth session.
 * Throws AuthError(401) if not logged in.
 */
export async function requireSession() {
  const reqHeaders = await headers();
  const sessionData = await auth.api.getSession({
    headers: reqHeaders,
  });

  if (!sessionData || !sessionData.user) {
    throw new AuthError('UNAUTHORIZED: You must be signed in to perform this action', 401);
  }

  return sessionData;
}

/**
 * Requires an active session with role === 'admin'.
 * Throws AuthError(403) if not an administrator.
 */
export async function requireAdmin() {
  const sessionData = await requireSession();

  if (sessionData.user.role !== 'admin') {
    throw new AuthError('FORBIDDEN: Administrative privileges required', 403);
  }

  return sessionData;
}

/**
 * Ensures the currently logged-in user is either the resource owner or an administrator.
 * Throws AuthError(403) if not authorized.
 */
export async function requireOwner(resourceOwnerId: string) {
  const sessionData = await requireSession();

  const isOwner = sessionData.user.id === resourceOwnerId;
  const isAdmin = sessionData.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new AuthError('FORBIDDEN: You do not have permission to modify this resource', 403);
  }

  return {
    ...sessionData,
    isOwner,
    isAdmin,
  };
}

/**
 * Returns the current session's viewer info if signed in, or null if unauthenticated.
 * Never throws.
 */
export async function getViewer(): Promise<{ userId: string; role: 'admin' | 'user' } | null> {
  try {
    const reqHeaders = await headers();
    const sessionData = await auth.api.getSession({
      headers: reqHeaders,
    });
    if (!sessionData?.user) return null;
    return {
      userId: sessionData.user.id,
      role: (sessionData.user.role as 'admin' | 'user') || 'user',
    };
  } catch {
    return null;
  }
}
