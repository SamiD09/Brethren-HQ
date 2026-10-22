import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .default(
      process.env.DATABASE_URL ||
        process.env.brethrenhq_DATABASE_URL ||
        process.env.POSTGRES_URL ||
        'postgresql://dummy:dummy@localhost:5432/dummy'
    ),
  DATABASE_URL_UNPOOLED: z.string().optional().default(''),
  TEST_DATABASE_URL: z.string().optional().default(''),
  TEST_DATABASE_URL_UNPOOLED: z.string().optional().default(''),
  ALLOWED_DB_HOSTS: z.string().optional().default(''),
  ADMIN_EMAIL: z.string().optional().default(''),
  BETTER_AUTH_SECRET: z
    .string()
    .min(16, 'BETTER_AUTH_SECRET must be at least 16 characters')
    .default('development_secret_only_replace_in_production'),
  BETTER_AUTH_URL: z
    .string()
    .url()
    .default(
      process.env.BETTER_AUTH_URL ||
        (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
    ),
  ENCRYPTION_KEY: z
    .string()
    .min(32, 'ENCRYPTION_KEY must be at least 32 characters')
    .default('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'),
  GITHUB_CLIENT_ID: z.string().optional().default(''),
  GITHUB_CLIENT_SECRET: z.string().optional().default(''),
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),
  FIGMA_CLIENT_ID: z.string().optional().default(''),
  FIGMA_CLIENT_SECRET: z.string().optional().default(''),
  FIGMA_REDIRECT_URI: z.string().optional().default('https://brethrenhq.xyz/api/integrations/figma/callback'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  MICROLINK_API_KEY: z.string().optional().default(''),
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url()
    .default(
      process.env.NEXT_PUBLIC_APP_URL ||
        (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
    ),
  OLD_DATABASE_URL: z.string().optional().default(''),
  OLD_DJANGO_SECRET_KEY: z.string().optional().default(''),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Invalid environment variables. Check process logs.');
  }
}

export const env = parsed.success ? parsed.data : envSchema.parse({});
