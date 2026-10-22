import { db } from '@/server/db';
import { authorizedEmail } from '@/server/db/schema';
import { env } from '@/lib/env';
import { parseDbHost, isHostAllowlisted } from '@/server/db/guards';
import { sql } from 'drizzle-orm';

let checkExecuted = false;

export interface StartupCheckResult {
  hasAuthorizedEmails: boolean;
  authorizedEmailCount: number;
  authTablesExist: boolean;
  missingAuthTables: string[];
  dbHost: string;
  dbBranch: string;
  isPooled: boolean;
  githubConfigured: boolean;
  googleConfigured: boolean;
  baseUrlValid: boolean;
  warnings: string[];
}

export async function runAuthStartupCheck(): Promise<StartupCheckResult> {
  const warnings: string[] = [];
  let emailCount = 0;
  let hasAuthorizedEmails = false;
  let authTablesExist = false;
  const missingAuthTables: string[] = [];

  // 1. Inspect Database Host & Neon Branch
  const hostInfo = parseDbHost(env.DATABASE_URL);
  const branchName: string =
    hostInfo.knownBranch === 'main' ? 'main (PRODUCTION)' : hostInfo.knownBranch || 'unknown';

  // Verify allowlist status for dev
  if (process.env.NODE_ENV === 'development') {
    const isAllowlisted = isHostAllowlisted(hostInfo.hostname);
    if (!isAllowlisted && hostInfo.hostname !== 'localhost') {
      warnings.push(
        `SECURITY: Database host '${hostInfo.hostname}' is not listed in ALLOWED_DB_HOSTS.`
      );
    }
  }

  // 2. Check Auth Tables existence in PostgreSQL
  const requiredTables = ['user', 'session', 'account', 'verification', 'authorized_email'];
  try {
    const tableRows = await db.execute<{ table_name: string }>(
      sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('user', 'session', 'account', 'verification', 'authorized_email');`
    );
    
    // In neon-http, db.execute returns array of rows or { rows: [...] }
    const rows = Array.isArray(tableRows) ? tableRows : (tableRows as { rows?: { table_name: string }[] }).rows || [];
    const foundTableNames = new Set(rows.map((r: { table_name: string }) => r.table_name));

    for (const tbl of requiredTables) {
      if (!foundTableNames.has(tbl)) {
        missingAuthTables.push(tbl);
      }
    }

    if (missingAuthTables.length > 0) {
      warnings.push(
        `CRITICAL: Missing database tables: [${missingAuthTables.join(', ')}]. Run 'pnpm db:migrate' to initialize them.`
      );
    } else {
      authTablesExist = true;
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    warnings.push(`SCHEMA CHECK FAILED: Could not inspect database tables (${msg}).`);
  }

  // 3. Check authorized_email table count
  if (!missingAuthTables.includes('authorized_email')) {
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
      warnings.push(`WHITELIST CHECK FAILED: Could not query 'authorized_email' table (${msg}).`);
    }
  }

  // 4. Check OAuth Credentials
  const githubConfigured = Boolean(
    env.GITHUB_CLIENT_ID &&
      env.GITHUB_CLIENT_SECRET &&
      !env.GITHUB_CLIENT_ID.startsWith('dummy_')
  );
  if (!githubConfigured) {
    warnings.push(
      "OAUTH NOTICE: GitHub credentials missing. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in .env."
    );
  }

  const googleConfigured = Boolean(
    env.GOOGLE_CLIENT_ID &&
      env.GOOGLE_CLIENT_SECRET &&
      !env.GOOGLE_CLIENT_ID.startsWith('dummy_')
  );
  if (!googleConfigured) {
    warnings.push(
      "OAUTH NOTICE: Google credentials missing. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env."
    );
  }

  // 5. Check Base URL / Origin
  let baseUrlValid = true;
  if (process.env.NODE_ENV === 'production') {
    if (env.BETTER_AUTH_URL.includes('localhost') || env.BETTER_AUTH_URL.includes('127.0.0.1')) {
      baseUrlValid = false;
      warnings.push(
        `PRODUCTION MISCONFIGURATION: BETTER_AUTH_URL is '${env.BETTER_AUTH_URL}'. It must be set to your production canonical domain (e.g. https://brethrenhq.xyz).`
      );
    }
  }

  // Dev diagnostic startup banner
  if (process.env.NODE_ENV !== 'test') {
    const border = '═'.repeat(78);
    console.log(`\n╔${border}╗`);
    console.log(`║                    BRETHRENHQ RUNTIME STARTUP REPORT                        ║`);
    console.log(`╠${border}╣`);
    console.log(`║  Database Host : ${hostInfo.hostname.padEnd(59)} ║`);
    console.log(`║  Neon Branch   : ${branchName.padEnd(59)} ║`);
    console.log(`║  Connection    : ${(hostInfo.isPooled ? 'Pooled (-pooler)' : 'Direct (unpooled)').padEnd(59)} ║`);
    console.log(`║  Auth Tables   : ${(missingAuthTables.length === 0 ? 'All 5 present' : `Missing: ${missingAuthTables.join(', ')}`).padEnd(59)} ║`);
    console.log(`║  Whitelist     : ${`${emailCount} authorized email(s)`.padEnd(59)} ║`);

    if (warnings.length > 0) {
      console.log(`╠${border}╣`);
      console.log(`║  SYSTEM WARNINGS:                                                            ║`);
      for (const w of warnings) {
        console.log(`║  [!] ${w.padEnd(72).slice(0, 72)} ║`);
      }
    }
    console.log(`╚${border}╝\n`);
  }

  return {
    hasAuthorizedEmails,
    authorizedEmailCount: emailCount,
    authTablesExist,
    missingAuthTables,
    dbHost: hostInfo.hostname,
    dbBranch: branchName,
    isPooled: hostInfo.isPooled,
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
