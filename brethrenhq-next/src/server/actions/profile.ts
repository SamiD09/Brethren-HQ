'use server';

import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { profile, user, auditLog } from '@/server/db/schema';
import { requireSession } from '@/server/authorization';
import { checkRateLimit } from '@/server/rate-limiter';
import { profileUpdateSchema, ProfileUpdateInput } from '@/lib/validations';

export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Updates the authenticated user's profile and privacy toggles.
 */
export async function updateProfileAction(
  rawInput: ProfileUpdateInput,
): Promise<ActionResponse<{ slug: string }>> {
  try {
    const session = await requireSession();

    // Rate limiting: 30 requests per 60 seconds
    const rl = checkRateLimit(`action:profile:update:${session.user.id}`, 30, 60);
    if (!rl.success) {
      return { success: false, error: 'Too many updates. Please wait a moment.' };
    }

    const parseResult = profileUpdateSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return {
        success: false,
        error: 'Validation failed. Please check your inputs.',
        fieldErrors: parseResult.error.flatten().fieldErrors,
      };
    }

    const data = parseResult.data;

    const existingProfile = await db.query.profile.findFirst({
      where: eq(profile.userId, session.user.id),
    });

    if (!existingProfile) {
      return { success: false, error: 'Profile not found.' };
    }

    // Update profile
    await db
      .update(profile)
      .set({
        displayName: data.displayName,
        bio: data.bio,
        roleTitle: data.roleTitle,
        skills: data.skills,
        location: data.location,
        locationPublic: data.locationPublic,
        githubUrl: data.githubUrl || null,
        githubPublic: data.githubPublic,
        portfolioUrl: data.portfolioUrl || null,
        portfolioPublic: data.portfolioPublic,
        twitterUrl: data.twitterUrl || null,
        twitterPublic: data.twitterPublic,
        linkedinUrl: data.linkedinUrl || null,
        linkedinPublic: data.linkedinPublic,
        whatsappNumber: data.whatsappNumber || null,
        whatsappPublic: data.whatsappPublic,
        contactEmail: data.contactEmail || null,
        contactEmailPublic: data.contactEmailPublic,
        isPublic: data.isPublic,
        showProjects: data.showProjects,
        searchIndexable: data.searchIndexable,
        theme: data.theme,
        updatedAt: new Date(),
      })
      .where(eq(profile.id, existingProfile.id));

    // Sync displayName with user table if provided
    if (data.displayName && data.displayName !== session.user.name) {
      await db
        .update(user)
        .set({ name: data.displayName, updatedAt: new Date() })
        .where(eq(user.id, session.user.id));
    }

    // Log update
    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: session.user.id,
      action: 'profile.update',
      targetType: 'profile',
      targetId: existingProfile.id,
      metadata: {
        slug: existingProfile.slug,
        isPublic: data.isPublic,
      },
    });

    revalidatePath(`/profile/${existingProfile.slug}`);
    revalidatePath('/brothers');
    revalidatePath('/');

    return {
      success: true,
      data: { slug: existingProfile.slug },
    };
  } catch (error) {
    console.error('updateProfileAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An error occurred while updating profile.',
    };
  }
}

/**
 * Updates the user's avatar image URL after a Cloudinary upload.
 */
export async function updateAvatarAction(
  avatarUrl: string,
): Promise<ActionResponse<{ avatarUrl: string }>> {
  try {
    const session = await requireSession();

    if (!avatarUrl || (!avatarUrl.startsWith('https://res.cloudinary.com/') && !avatarUrl.startsWith('https://'))) {
      return { success: false, error: 'Invalid avatar image URL.' };
    }

    const existingProfile = await db.query.profile.findFirst({
      where: eq(profile.userId, session.user.id),
    });

    if (!existingProfile) {
      return { success: false, error: 'Profile not found.' };
    }

    await db
      .update(profile)
      .set({ avatarUrl, updatedAt: new Date() })
      .where(eq(profile.id, existingProfile.id));

    await db
      .update(user)
      .set({ image: avatarUrl, updatedAt: new Date() })
      .where(eq(user.id, session.user.id));

    revalidatePath(`/profile/${existingProfile.slug}`);
    revalidatePath('/brothers');

    return { success: true, data: { avatarUrl } };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update avatar.',
    };
  }
}
