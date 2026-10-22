import { db } from '@/server/db';
import { authorizedEmail } from '@/server/db/schema';
import { env } from '@/lib/env';
import { sql } from 'drizzle-orm';

let checkExecuted = false;

export interface StartupCheckResult {
  hasAuthorizedEmails: boolean;
  authorizedEmailCount: number;
  githubConfigured: boolean;
  googleConfigured: boolean;
  baseUrlValid: boolean;
  warnings: string[];
}

export async function runAuthStartupCheck(): Promise<StartupCheckResult> {
  const warnings: string[] = [];
  let emailCount = 0;
  let hasAuthorizedEmails = false;

  // 1. Check authorized_email table
  try {
    const result = await db.select({ count: sql<number>`count(*)::int` }).from(authorizedEmail);
    emailCount = result[0]?.count ?? 0;
    hasAuthorizedEmails = emailCount > 0;
    if (!hasAuthorizedEmails) {
      warnings.push(
        "CRITICAL: The 'authorized_email' table is completely empty! All sign-in attempts will be blocked by the invite-only whitelist. Run 'pnpm db:seed' or 'pnpm auth:add-admin' to authorize an email."
      );
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    warnings.push(`DATABASE CHECK FAILED: Could not query 'authorized_email' table (${msg}).`);
  }

  // 2. Check GitHub credentials
  const githubConfigured = Boolean(
    env.GITHUB_CLIENT_ID &&
      env.GITHUB_CLIENT_SECRET &&
      !env.GITHUB_CLIENT_ID.startsWith('dummy_')
  );
  if (!githubConfigured) {
    warnings.push(
      "OAUTH WARNING: GitHub credentials missing. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in .env."
    );
  }

  // 3. Check Google credentials
  const googleConfigured = Boolean(
    env.GOOGLE_CLIENT_ID &&
      env.GOOGLE_CLIENT_SECRET &&
      !env.GOOGLE_CLIENT_ID.startsWith('dummy_')
  );
  if (!googleConfigured) {
    warnings.push(
      "OAUTH WARNING: Google credentials missing. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env."
    );
  }

  // 4. Check Base URL / Origin
  let baseUrlValid = true;
  if (process.env.NODE_ENV === 'production') {
    if (env.BETTER_AUTH_URL.includes('localhost') || env.BETTER_AUTH_URL.includes('127.0.0.1')) {
      baseUrlValid = false;
      warnings.push(
        `PRODUCTION MISCONFIGURATION: BETTER_AUTH_URL is '${env.BETTER_AUTH_URL}'. It must be set to your production canonical domain (e.g. https://brethrenhq.xyz).`
      );
    }
  } else {
    if (!env.BETTER_AUTH_URL.includes('localhost') && !env.BETTER_AUTH_URL.includes('127.0.0.1')) {
      warnings.push(
        `DEVELOPMENT NOTICE: BETTER_AUTH_URL is '${env.BETTER_AUTH_URL}', but you are in development mode. Ensure you are accessing through this URL or that trustedOrigins includes your local origin.`
      );
    }
  }

  // Print formatted warning box in server logs if any warning found
  if (warnings.length > 0) {
    const border = '═'.repeat(78);
    console.warn(`\n╔${border}╗`);
    console.warn(`║                    BRETHRENHQ AUTHENTICATION STARTUP CHECK                   ║`);
    console.warn(`╠${border}╣`);
    for (const w of warnings) {
      console.warn(`║  [!] ${w.padEnd(72).slice(0, 72)} ║`);
    }
    console.warn(`╚${border}╝\n`);
  }

  return {
    hasAuthorizedEmails,
    authorizedEmailCount: emailCount,
    githubConfigured,
    googleConfigured,
    baseUrlValid,
    warnings,
  };
}

/**
 * Triggers the startup check once per process lifetime in development mode.
 */
export function ensureStartupCheck(): void {
  if (checkExecuted) return;
  checkExecuted = true;
  runAuthStartupCheck().catch((err) => {
    console.error('Failed to execute auth startup check:', err);
  });
}
