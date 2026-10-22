import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { profile } from '@/server/db/schema';
import crypto from 'crypto';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

/**
 * Ensures a unique slug exists for the new profile, handling collisions with -1, -2, etc.
 */
export async function generateUniqueSlug(baseText: string, excludeUserId?: string): Promise<string> {
  let baseSlug = slugify(baseText);
  if (!baseSlug) {
    baseSlug = `brother-${crypto.randomBytes(3).toString('hex')}`;
  }

  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await db
      .select({ id: profile.id, userId: profile.userId })
      .from(profile)
      .where(eq(profile.slug, candidate))
      .limit(1);

    if (existing.length === 0 || (excludeUserId && existing[0].userId === excludeUserId)) {
      return candidate;
    }

    candidate = `${baseSlug}-${counter}`;
    counter++;

    if (counter > 100) {
      return `${baseSlug}-${crypto.randomBytes(4).toString('hex')}`;
    }
  }
}

/**
 * Auto-provisions a profile for a newly authenticated user.
 */
export async function ensureUserProfile(userData: {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  githubLogin?: string | null;
}) {
  const existing = await db
    .select()
    .from(profile)
    .where(eq(profile.userId, userData.id))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const baseName = userData.name || userData.email.split('@')[0];
  const uniqueSlug = await generateUniqueSlug(baseName, userData.id);

  const newProfile = {
    id: crypto.randomUUID(),
    userId: userData.id,
    slug: uniqueSlug,
    displayName: userData.name || '',
    bio: '',
    roleTitle: '',
    skills: [],
    avatarUrl: userData.image || '',
    location: '',
    locationPublic: true,
    githubUrl: userData.githubLogin ? `https://github.com/${userData.githubLogin}` : '',
    githubPublic: true,
    portfolioUrl: '',
    portfolioPublic: true,
    twitterUrl: '',
    twitterPublic: true,
    linkedinUrl: '',
    linkedinPublic: true,
    whatsappNumber: '',
    whatsappPublic: false,
    contactEmail: userData.email,
    contactEmailPublic: true,
    isPublic: true,
    showProjects: true,
    theme: 'system' as const,
  };

  await db.insert(profile).values(newProfile);
  return newProfile;
}
