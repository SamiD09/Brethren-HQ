import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';
import { env } from '@/lib/env';

// Neon Serverless HTTP client uses pooled connection string for optimal latency and connection reuse
const sql = neon(env.DATABASE_URL);
export const db = drizzle(sql, { schema });

// In development, trigger the startup diagnostic check to report active host, branch, and auth tables
if (typeof window === 'undefined' && process.env.NODE_ENV === 'development') {
  setTimeout(() => {
    import('@/server/auth/startup-check')
      .then((m) => m.ensureStartupCheck())
      .catch(() => {});
  }, 50);
}

export * from './schema';
