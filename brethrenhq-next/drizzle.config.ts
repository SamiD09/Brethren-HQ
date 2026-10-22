import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import { env } from './src/lib/env';
import { assertDestructiveOperationAllowed } from './src/server/db/guards';

// Use direct unpooled connection for migrations as recommended by Neon & Drizzle
const migrationUrl = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;

// Guard against destructive commands (drop, push)
const commandArgs = process.argv.join(' ');
if (commandArgs.includes('drop') || commandArgs.includes('push')) {
  assertDestructiveOperationAllowed(
    commandArgs.includes('push') ? 'push' : 'drop',
    migrationUrl
  );
}

export default defineConfig({
  schema: './src/server/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: migrationUrl,
  },
});
