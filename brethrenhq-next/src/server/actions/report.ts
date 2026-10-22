'use server';

import crypto from 'crypto';
import { z } from 'zod';
import { headers } from 'next/headers';
import { db } from '@/server/db';
import { auditLog, project, profile } from '@/server/db/schema';
import { getViewer } from '@/server/authorization';
import { rateLimitReports } from '@/server/rate-limiter';
import { eq } from 'drizzle-orm';

const reportSchema = z.object({
  targetType: z.enum(['project', 'profile']),
  targetId: z.string().min(1, 'Target ID is required'),
  reason: z.enum(['copyright', 'malware', 'harassment', 'spam', 'other']),
  details: z.string().max(1000, 'Details cannot exceed 1000 characters').optional().default(''),
});

export type ReportInput = z.infer<typeof reportSchema>;

export async function reportContentAction(input: ReportInput): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    const parsed = reportSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || 'Invalid report parameters.',
      };
    }

    const { targetType, targetId, reason, details } = parsed.data;

    // Rate limiting identifier
    const reqHeaders = await headers();
    const forwarded = reqHeaders.get('x-forwarded-for') || '127.0.0.1';
    const clientIp = forwarded.split(',')[0]?.trim() || '127.0.0.1';
    const viewer = await getViewer();
    const identifier = viewer?.userId || clientIp;

    const rateResult = rateLimitReports(identifier);
    if (!rateResult.success) {
      return {
        success: false,
        error: 'Too many reports submitted. Please wait before submitting another report.',
      };
    }

    // Verify target exists
    if (targetType === 'project') {
      const existing = await db
        .select({ id: project.id, title: project.title })
        .from(project)
        .where(eq(project.id, targetId))
        .limit(1);
      if (!existing[0]) {
        return { success: false, error: 'The project you are reporting was not found.' };
      }
    } else {
      const existing = await db
        .select({ id: profile.id, displayName: profile.displayName })
        .from(profile)
        .where(eq(profile.id, targetId))
        .limit(1);
      if (!existing[0]) {
        return { success: false, error: 'The profile you are reporting was not found.' };
      }
    }

    // Insert into audit_log so collective administrators can review it
    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: viewer?.userId || null,
      action: 'content.reported',
      targetType,
      targetId,
      metadata: {
        reason,
        details: details || null,
        reporterIp: clientIp === '127.0.0.1' ? 'local' : 'external',
        reportedAt: new Date().toISOString(),
      },
    });

    return {
      success: true,
      message: 'Report received. Collective administrators will review the reported content.',
    };
  } catch (error) {
    console.error('reportContentAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Could not process report.',
    };
  }
}
