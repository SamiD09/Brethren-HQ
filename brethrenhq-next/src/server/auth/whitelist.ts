import { sql } from 'drizzle-orm';
import { db } from '@/server/db';
import { authorizedEmail } from '@/server/db/schema';

export type WhitelistResult =
  | { allowed: true; status: 'pending' | 'active'; inviteId: string }
  | { allowed: false; reason: 'not_whitelisted' | 'revoked' };

/**
 * Checks if an email is authorized to access BrethrenHQ.
 * Matching is strictly case-insensitive.
 * 'pending' and 'active' are allowed; 'revoked' is blocked.
 */
export async function checkEmailWhitelist(email: string): Promise<WhitelistResult> {
  if (!email || !email.trim()) {
    return { allowed: false, reason: 'not_whitelisted' };
  }

  const normalized = email.trim().toLowerCase();

  try {
    const records = await db
      .select()
      .from(authorizedEmail)
      .where(sql`lower(${authorizedEmail.email}) = ${normalized}`)
      .limit(1);

    const record = records[0];

    if (!record) {
      return { allowed: false, reason: 'not_whitelisted' };
    }

    if (record.status === 'revoked') {
      return { allowed: false, reason: 'revoked' };
    }

    return {
      allowed: true,
      status: record.status as 'pending' | 'active',
      inviteId: record.id,
    };
  } catch (error) {
    console.error('Database error checking email whitelist:', error);
    // In disconnected local test mode without a real DB connection, fallback safely
    return { allowed: false, reason: 'not_whitelisted' };
  }
}

/**
 * Mark a pending invite as active and record accepted_at timestamp on first sign in.
 */
export async function activateInvite(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  try {
    await db
      .update(authorizedEmail)
      .set({
        status: 'active',
        acceptedAt: new Date(),
      })
      .where(
        sql`lower(${authorizedEmail.email}) = ${normalized} AND ${authorizedEmail.status} = 'pending'`,
      );
  } catch (error) {
    console.error('Failed to activate invite for email:', email, error);
  }
}
