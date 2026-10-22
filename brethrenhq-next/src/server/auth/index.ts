import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@/server/db';
import * as schema from '@/server/db/schema';
import { env } from '@/lib/env';
import { checkEmailWhitelist, activateInvite } from './whitelist';
import { ensureUserProfile } from './profile-provisioning';
import { ensureStartupCheck } from './startup-check';
import { sql } from 'drizzle-orm';

if (process.env.NODE_ENV !== 'test') {
  ensureStartupCheck();
}

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [
    'https://brethrenhq.xyz',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3001',
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(env.NEXT_PUBLIC_APP_URL ? [env.NEXT_PUBLIC_APP_URL] : []),
  ],
  advanced: {
    useSecureCookies: process.env.NODE_ENV === 'production',
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ['github', 'google'],
    },
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'member',
        input: false,
      },
      termsVersion: {
        type: 'string',
        required: false,
        defaultValue: '2.0',
        input: false,
      },
      termsAcceptedAt: {
        type: 'date',
        required: false,
        input: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID || 'dummy_github_client_id',
      clientSecret: env.GITHUB_CLIENT_SECRET || 'dummy_github_client_secret',
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID || 'dummy_google_client_id',
      clientSecret: env.GOOGLE_CLIENT_SECRET || 'dummy_google_client_secret',
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (sessionData) => {
          // Guard against revoked members maintaining active login sessions
          try {
            const records = await db
              .select({ email: schema.user.email })
              .from(schema.user)
              .where(sql`${schema.user.id} = ${sessionData.userId}`)
              .limit(1);
            if (records[0]?.email) {
              const status = await checkEmailWhitelist(records[0].email);
              if (!status.allowed) {
                throw new Error(`UNAUTHORIZED_EMAIL: ${records[0].email}`);
              }
            }
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : '';
            if (msg.includes('UNAUTHORIZED_EMAIL')) {
              throw err;
            }
          }
          return { data: sessionData };
        },
      },
    },
    user: {
      create: {
        before: async (userData) => {
          // Strict whitelist enforcement on user creation hook
          const whitelistStatus = await checkEmailWhitelist(userData.email);
          if (!whitelistStatus.allowed) {
            throw new Error(`UNAUTHORIZED_EMAIL: ${userData.email}`);
          }
          return { data: userData };
        },
        after: async (createdUser) => {
          // Activate invite on database creation
          await activateInvite(createdUser.email);
          // Auto-provision user profile with unique slug & defaults
          await ensureUserProfile({
            id: createdUser.id,
            name: createdUser.name,
            email: createdUser.email,
            image: createdUser.image,
          });
        },
      },
    },
  },
});
