import crypto from 'crypto';
import { db } from '../src/server/db';
import {
  user,
  profile,
  authorizedEmail,
  project,
  figmaConnection,
  figmaFile,
} from '../src/server/db/schema';
import { decryptDjangoFernet } from '../src/server/fernet';
import { encryptToken } from '../src/server/encryption';
import { env } from '../src/lib/env';

export interface MigrationSummary {
  dryRun: boolean;
  usersProcessed: number;
  profilesCreated: number;
  whitelistMigrated: number;
  projectsMigrated: number;
  figmaConnectionsReencrypted: number;
  figmaFilesMigrated: number;
  errors: string[];
}

export function parseCommaSeparated(str?: string | null): string[] {
  if (!str) return [];
  return str
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

/**
 * Migration runner that transforms legacy Django models to Next.js schema.
 */
export async function runDjangoMigration(options: {
  dryRun?: boolean;
  djangoSecretKey?: string;
  sourceData?: {
    users?: Array<{
      id: number | string;
      username: string;
      email: string;
      first_name?: string;
      last_name?: string;
      is_staff?: boolean;
      is_superuser?: boolean;
      date_joined?: string;
      profile?: {
        bio?: string;
        role_title?: string;
        skills?: string;
        avatar_url?: string;
        location?: string;
        location_public?: boolean;
        github_url?: string;
        github_public?: boolean;
        portfolio_url?: string;
        portfolio_public?: boolean;
        twitter_url?: string;
        twitter_public?: boolean;
        linkedin_url?: string;
        linkedin_public?: boolean;
        whatsapp_number?: string;
        whatsapp_public?: boolean;
        is_public?: boolean;
        show_projects?: boolean;
      };
    }>;
    whitelist?: Array<{
      email: string;
      notes?: string;
      status?: 'pending' | 'active' | 'revoked';
      created_at?: string;
    }>;
    projects?: Array<{
      id?: number | string;
      user_id: number | string;
      title: string;
      description?: string;
      project_type?: string;
      source?: 'github' | 'figma' | 'manual';
      repo_name?: string;
      repo_url?: string;
      repo_id?: number;
      demo_url?: string;
      og_image_url?: string;
      technologies?: string;
      is_public?: boolean;
      created_at?: string;
    }>;
    figmaConnections?: Array<{
      user_id: number | string;
      access_token: string; // Fernet encrypted
      refresh_token?: string; // Fernet encrypted
      figma_user_id?: string;
      figma_email?: string;
      figma_handle?: string;
      figma_avatar_url?: string;
    }>;
    figmaFiles?: Array<{
      user_id: number | string;
      file_key: string;
      file_name: string;
      thumbnail_url?: string;
      figma_url?: string;
      is_public?: boolean;
    }>;
  };
}): Promise<MigrationSummary> {
  const dryRun = Boolean(options.dryRun);
  const secretKey = options.djangoSecretKey || env.OLD_DJANGO_SECRET_KEY || 'django-insecure-test-key';
  const data = options.sourceData || {};

  const summary: MigrationSummary = {
    dryRun,
    usersProcessed: 0,
    profilesCreated: 0,
    whitelistMigrated: 0,
    projectsMigrated: 0,
    figmaConnectionsReencrypted: 0,
    figmaFilesMigrated: 0,
    errors: [],
  };

  const idMap = new Map<string | number, string>(); // legacy id -> new uuid
  const usedSlugs = new Set<string>();

  console.log(`[MIGRATION] Starting Django -> BrethrenHQ Next Rebuild migration (dryRun=${dryRun})...`);

  // 1. Migrate Whitelist
  if (data.whitelist) {
    for (const item of data.whitelist) {
      try {
        summary.whitelistMigrated++;
        if (!dryRun) {
          await db
            .insert(authorizedEmail)
            .values({
              id: crypto.randomUUID(),
              email: item.email.trim().toLowerCase(),
              notes: item.notes || null,
              status: item.status || 'active',
              createdAt: item.created_at ? new Date(item.created_at) : new Date(),
            })
            .onConflictDoNothing();
        }
      } catch (err) {
        summary.errors.push(`Whitelist [${item.email}]: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 2. Migrate Users and Profiles
  if (data.users) {
    for (const u of data.users) {
      try {
        const newUserId = crypto.randomUUID();
        idMap.set(u.id, newUserId);
        summary.usersProcessed++;

        const displayName = [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username;
        const role: 'admin' | 'member' = u.is_staff || u.is_superuser ? 'admin' : 'member';

        // Collision-resistant slug
        let baseSlug = slugify(u.username || displayName);
        if (!baseSlug) baseSlug = `brother-${newUserId.slice(0, 6)}`;
        let candidateSlug = baseSlug;
        let counter = 1;
        while (usedSlugs.has(candidateSlug)) {
          candidateSlug = `${baseSlug}-${counter++}`;
        }
        usedSlugs.add(candidateSlug);

        const prof = u.profile || {};
        const skillsArray = parseCommaSeparated(prof.skills);

        if (!dryRun) {
          // Insert User
          await db.insert(user).values({
            id: newUserId,
            name: displayName,
            email: u.email.trim().toLowerCase(),
            role,
            image: prof.avatar_url || null,
            emailVerified: true,
            createdAt: u.date_joined ? new Date(u.date_joined) : new Date(),
          });

          // Insert Profile
          await db.insert(profile).values({
            id: crypto.randomUUID(),
            userId: newUserId,
            slug: candidateSlug,
            displayName,
            bio: prof.bio || null,
            roleTitle: prof.role_title || null,
            skills: skillsArray,
            avatarUrl: prof.avatar_url || null,
            location: prof.location || null,
            locationPublic: prof.location_public ?? true,
            githubUrl: prof.github_url || null,
            githubPublic: prof.github_public ?? true,
            portfolioUrl: prof.portfolio_url || null,
            portfolioPublic: prof.portfolio_public ?? true,
            twitterUrl: prof.twitter_url || null,
            twitterPublic: prof.twitter_public ?? true,
            linkedinUrl: prof.linkedin_url || null,
            linkedinPublic: prof.linkedin_public ?? true,
            whatsappNumber: prof.whatsapp_number || null,
            whatsappPublic: prof.whatsapp_public ?? false,
            contactEmail: u.email.trim().toLowerCase(),
            contactEmailPublic: true,
            isPublic: prof.is_public ?? true,
            showProjects: prof.show_projects ?? true,
            theme: 'system',
          });
        }
        summary.profilesCreated++;
      } catch (err) {
        summary.errors.push(`User [${u.username}]: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 3. Migrate Projects
  if (data.projects) {
    for (const p of data.projects) {
      try {
        const ownerId = idMap.get(p.user_id);
        if (!ownerId && !dryRun) {
          summary.errors.push(`Project [${p.title}]: Owner user ${p.user_id} not found in map.`);
          continue;
        }

        const techArray = parseCommaSeparated(p.technologies);
        summary.projectsMigrated++;

        if (!dryRun) {
          await db.insert(project).values({
            id: crypto.randomUUID(),
            ownerId: ownerId!,
            source: p.source || 'manual',
            projectType: p.project_type || 'web',
            title: p.title,
            description: p.description || '',
            repoName: p.repo_name || null,
            repoUrl: p.repo_url || null,
            repoId: p.repo_id || null,
            demoUrl: p.demo_url || null,
            ogImageUrl: p.og_image_url || null,
            technologies: techArray,
            isPublic: p.is_public ?? true,
            createdAt: p.created_at ? new Date(p.created_at) : new Date(),
          });
        }
      } catch (err) {
        summary.errors.push(`Project [${p.title}]: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 4. Migrate & Re-encrypt Figma Connections
  if (data.figmaConnections) {
    for (const fc of data.figmaConnections) {
      try {
        const ownerId = idMap.get(fc.user_id);
        if (!ownerId && !dryRun) {
          summary.errors.push(`Figma Connection: User ${fc.user_id} not found.`);
          continue;
        }

        // Decrypt Django Fernet token
        let decryptedAccess = fc.access_token;
        try {
          decryptedAccess = decryptDjangoFernet(fc.access_token, secretKey);
        } catch {
          // If already plain text (e.g. test fixture), continue
        }

        let decryptedRefresh: string | null = null;
        if (fc.refresh_token) {
          try {
            decryptedRefresh = decryptDjangoFernet(fc.refresh_token, secretKey);
          } catch {
            decryptedRefresh = fc.refresh_token;
          }
        }

        // Re-encrypt with AES-256-GCM
        const encAccess = encryptToken(decryptedAccess).encrypted;
        const encRefresh = decryptedRefresh ? encryptToken(decryptedRefresh).encrypted : null;

        summary.figmaConnectionsReencrypted++;

        if (!dryRun) {
          await db.insert(figmaConnection).values({
            id: crypto.randomUUID(),
            userId: ownerId!,
            accessTokenEnc: encAccess,
            refreshTokenEnc: encRefresh,
            figmaUserId: fc.figma_user_id || null,
            figmaEmail: fc.figma_email || null,
            figmaHandle: fc.figma_handle || null,
            figmaAvatarUrl: fc.figma_avatar_url || null,
          });
        }
      } catch (err) {
        summary.errors.push(`Figma Connection [user ${fc.user_id}]: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 5. Migrate Figma Files
  if (data.figmaFiles) {
    for (const ff of data.figmaFiles) {
      try {
        const ownerId = idMap.get(ff.user_id);
        if (!ownerId && !dryRun) continue;

        summary.figmaFilesMigrated++;
        if (!dryRun) {
          await db.insert(figmaFile).values({
            id: crypto.randomUUID(),
            ownerId: ownerId!,
            fileKey: ff.file_key,
            fileName: ff.file_name,
            thumbnailUrl: ff.thumbnail_url || null,
            figmaUrl: ff.figma_url || null,
            isPublic: ff.is_public ?? true,
          });
        }
      } catch (err) {
        summary.errors.push(`Figma File [${ff.file_key}]: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  console.log(`[MIGRATION COMPLETE] Summary:`);
  console.log(`- Dry run: ${summary.dryRun}`);
  console.log(`- Whitelist addresses: ${summary.whitelistMigrated}`);
  console.log(`- Users processed: ${summary.usersProcessed}`);
  console.log(`- Profiles created: ${summary.profilesCreated}`);
  console.log(`- Projects migrated: ${summary.projectsMigrated}`);
  console.log(`- Figma connections re-encrypted (Fernet -> AES-256-GCM): ${summary.figmaConnectionsReencrypted}`);
  console.log(`- Figma files: ${summary.figmaFilesMigrated}`);
  console.log(`- Errors encountered: ${summary.errors.length}`);

  return summary;
}

if (process.argv[1]?.includes('migrate-from-django')) {
  const isDryRun = process.argv.includes('--dry-run');
  runDjangoMigration({
    dryRun: isDryRun,
    djangoSecretKey: process.env.OLD_DJANGO_SECRET_KEY,
  }).catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
}
