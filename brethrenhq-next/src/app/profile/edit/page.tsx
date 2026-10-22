import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { eq, and, isNull, desc } from 'drizzle-orm';
import { db } from '@/server/db';
import { profile, project, user } from '@/server/db/schema';
import { getViewer } from '@/server/authorization';
import { ensureUserProfile } from '@/server/auth/profile-provisioning';
import { ProfileEditorShell } from '@/components/profile/profile-editor-shell';
import { toPublicProject } from '@/server/privacy';

export const metadata = {
  title: 'Edit Profile & Projects · BrethrenHQ',
};

export default async function ProfileEditPage() {
  const viewer = await getViewer();

  if (!viewer) {
    redirect('/login?callbackUrl=/profile/edit');
  }

  // Fetch or provision member profile
  let memberProfile = await db.query.profile.findFirst({
    where: eq(profile.userId, viewer.userId),
  });

  if (!memberProfile) {
    // Provision missing profile
    const userRecord = await db.query.user.findFirst({
      where: eq(user.id, viewer.userId),
    });
    if (userRecord) {
      await ensureUserProfile({
        id: userRecord.id,
        name: userRecord.name,
        email: userRecord.email,
        image: userRecord.image,
      });
      memberProfile = await db.query.profile.findFirst({
        where: eq(profile.userId, viewer.userId),
      });
    }
  }

  if (!memberProfile) {
    redirect('/login');
  }

  // Fetch all user's projects (including private drafts)
  const rawProjects = await db
    .select()
    .from(project)
    .where(and(eq(project.ownerId, viewer.userId), isNull(project.deletedAt)))
    .orderBy(desc(project.createdAt));

  const sanitizedProjects = rawProjects
    .map((p) => toPublicProject(p, viewer))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Suspense fallback={<div className="font-mono text-xs text-[var(--muted)]">Loading workspace...</div>}>
        <ProfileEditorShell
          profile={memberProfile}
          projects={sanitizedProjects}
        />
      </Suspense>
    </div>
  );
}
