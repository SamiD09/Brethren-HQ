import { db } from '../src/server/db';
import { authorizedEmail } from '../src/server/db/schema';
import crypto from 'crypto';
import { z } from 'zod';

const emailSchema = z.string().email('Valid email address required');

async function main() {
  const inputEmail = process.env.ADMIN_EMAIL || process.argv[2];

  if (!inputEmail) {
    console.error(`
[ERROR] Missing admin email.
Usage:
  ADMIN_EMAIL="you@example.com" pnpm auth:add-admin
or:
  pnpm auth:add-admin you@example.com
`);
    process.exit(1);
  }

  const parsed = emailSchema.safeParse(inputEmail.trim().toLowerCase());
  if (!parsed.success) {
    console.error('[ERROR] Invalid email format:', parsed.error.issues[0]?.message);
    process.exit(1);
  }

  const email = parsed.data;

  try {
    const existing = await db
      .insert(authorizedEmail)
      .values({
        id: crypto.randomUUID(),
        email,
        notes: 'Administrator authorized via CLI script',
        status: 'active',
        acceptedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: authorizedEmail.email,
        set: {
          status: 'active',
          acceptedAt: new Date(),
          notes: 'Administrator re-authorized via CLI script',
        },
      })
      .returning();

    console.log(`[SUCCESS] Admin email authorized in whitelist database.`);
    console.log(`- Status: ${existing[0]?.status}`);
    console.log(`- Whitelist ID: ${existing[0]?.id}`);
    console.log(`You can now sign in with this email locally and in production.`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[DATABASE ERROR] Failed to authorize email:', msg);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[UNEXPECTED ERROR]', err);
  process.exit(1);
});
