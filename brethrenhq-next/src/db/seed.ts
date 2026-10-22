import { db } from '../server/db';
import { user, profile, project, authorizedEmail } from '../server/db/schema';
import { assertDatabaseHostAllowed } from '../server/db/guards';
import { eq, or } from 'drizzle-orm';
import crypto from 'crypto';

async function seed() {
  // Guard check: ensure we are targeting an allowlisted host (dev/test), never production
  assertDatabaseHostAllowed('seed');

  console.log('Seeding development database for BrethrenHQ...');

  // 1. Authorized Emails
  const adminEmail = (process.env.ADMIN_EMAIL || 'akwevagbesamuel@gmail.com').trim().toLowerCase();
  const ownerEmail = 'akwevagbesamuel@gmail.com';
  const fallbackAdmin = 'admin@brethrenhq.xyz';
  const member1Email = 'ada.okafor@brethrenhq.xyz';
  const member2Email = 'kofi.mensah@brethrenhq.xyz';
  const pendingEmail = 'new.invitee@brethrenhq.xyz';

  const rawAuthList = [
    {
      email: adminEmail,
      notes: 'Workshop Administrator',
      status: 'active' as const,
      acceptedAt: new Date(),
    },
    {
      email: ownerEmail,
      notes: 'Workspace Founder & Owner',
      status: 'active' as const,
      acceptedAt: new Date(),
    },
    {
      email: fallbackAdmin,
      notes: 'Initial workshop administrator',
      status: 'active' as const,
      acceptedAt: new Date(),
    },
    {
      email: member1Email,
      notes: 'Full-stack systems engineer',
      status: 'active' as const,
      acceptedAt: new Date(),
    },
    {
      email: member2Email,
      notes: 'Product designer & design systems architect',
      status: 'active' as const,
      acceptedAt: new Date(),
    },
    {
      email: pendingEmail,
      notes: 'Invited by Ada Okafor for CLI tooling',
      status: 'pending' as const,
      acceptedAt: null,
    },
  ];

  // Deduplicate and upsert authorized_email
  const seenEmails = new Set<string>();
  for (const item of rawAuthList) {
    if (!seenEmails.has(item.email)) {
      seenEmails.add(item.email);
      await db
        .insert(authorizedEmail)
        .values({
          id: crypto.randomUUID(),
          email: item.email,
          notes: item.notes,
          status: item.status,
          acceptedAt: item.acceptedAt,
        })
        .onConflictDoUpdate({
          target: authorizedEmail.email,
          set: {
            status: item.status,
            acceptedAt: item.acceptedAt,
            notes: item.notes,
          },
        });
    }
  }

  // 2. Users (upsert safely to obtain real user IDs)
  async function findOrCreateUser(name: string, email: string, role: 'admin' | 'member'): Promise<string> {
    const existing = await db.select().from(user).where(eq(user.email, email)).limit(1);
    if (existing[0]) {
      await db
        .update(user)
        .set({ role, name, emailVerified: true, termsVersion: '2.0', termsAcceptedAt: new Date() })
        .where(eq(user.email, email));
      return existing[0].id;
    }
    const newId = crypto.randomUUID();
    await db.insert(user).values({
      id: newId,
      name,
      email,
      emailVerified: true,
      role,
      termsVersion: '2.0',
      termsAcceptedAt: new Date(),
    });
    return newId;
  }

  const adminId = await findOrCreateUser('Samuel Akwev', adminEmail, 'admin');
  const member1Id = await findOrCreateUser('Ada Okafor', member1Email, 'member');
  const member2Id = await findOrCreateUser('Kofi Mensah', member2Email, 'member');

  // Also ensure ownerEmail is admin if distinct
  if (ownerEmail !== adminEmail) {
    await findOrCreateUser('Samuel Akwev', ownerEmail, 'admin');
  }

  // 3. Profiles (upsert by slug or userId)
  async function upsertProfile(
    userId: string,
    slug: string,
    data: Omit<typeof profile.$inferInsert, 'id' | 'userId' | 'slug'>
  ) {
    const existing = await db
      .select()
      .from(profile)
      .where(or(eq(profile.userId, userId), eq(profile.slug, slug)))
      .limit(1);
    if (existing[0]) {
      await db
        .update(profile)
        .set({ ...data, userId, slug, updatedAt: new Date() })
        .where(eq(profile.id, existing[0].id));
      return existing[0].id;
    }
    const newId = crypto.randomUUID();
    await db.insert(profile).values({
      id: newId,
      userId,
      slug,
      ...data,
    });
    return newId;
  }

  await upsertProfile(adminId, 'samuel-akwev', {
    displayName: 'Samuel Akwev',
    bio: 'Systems programmer and founder of the Brethren collective. Interested in local-first software and compilers.',
    roleTitle: 'Systems Architect',
    skills: ['TypeScript', 'Rust', 'Postgres', 'Distributed Systems'],
    location: 'Lagos, Nigeria',
    locationPublic: true,
    githubUrl: 'https://github.com/akwev',
    githubPublic: true,
    portfolioUrl: 'https://brethrenhq.xyz',
    portfolioPublic: true,
    contactEmail: adminEmail,
    contactEmailPublic: true,
    isPublic: true,
    showProjects: true,
  });

  await upsertProfile(member1Id, 'ada-okafor', {
    displayName: 'Ada Okafor',
    bio: 'Building resilient web services and developer tooling. Passionate about database query optimization and clean API design.',
    roleTitle: 'Full-Stack Developer',
    skills: ['Go', 'TypeScript', 'PostgreSQL', 'Docker', 'Next.js'],
    location: 'London, UK',
    locationPublic: true,
    githubUrl: 'https://github.com/adaokafor',
    githubPublic: true,
    contactEmail: member1Email,
    contactEmailPublic: true,
    isPublic: true,
    showProjects: true,
  });

  await upsertProfile(member2Id, 'kofi-mensah', {
    displayName: 'Kofi Mensah',
    bio: 'Product designer focusing on typographic hierarchy, design tokens, and accessible web experiences.',
    roleTitle: 'Design Systems Lead',
    skills: ['Figma', 'Design Systems', 'CSS Architecture', 'Accessibility'],
    location: 'Accra, Ghana',
    locationPublic: true,
    portfolioUrl: 'https://kofimensah.design',
    portfolioPublic: true,
    contactEmail: member2Email,
    contactEmailPublic: true,
    isPublic: true,
    showProjects: true,
  });

  // 4. Sample Projects (upsert by title)
  async function upsertProject(
    ownerId: string,
    title: string,
    data: Omit<typeof project.$inferInsert, 'id' | 'ownerId' | 'title'>
  ) {
    const existing = await db.select().from(project).where(eq(project.title, title)).limit(1);
    if (existing[0]) {
      await db
        .update(project)
        .set({ ...data, ownerId, updatedAt: new Date() })
        .where(eq(project.id, existing[0].id));
      return;
    }
    await db.insert(project).values({
      id: crypto.randomUUID(),
      ownerId,
      title,
      ...data,
    });
  }

  await upsertProject(member1Id, 'Nexus Query Optimizer', {
    source: 'github',
    projectType: 'web',
    description: 'Postgres query analyzer and index recommendation engine written in Go and TypeScript.',
    repoName: 'nexus-query-optimizer',
    repoUrl: 'https://github.com/adaokafor/nexus-query-optimizer',
    demoUrl: 'https://nexus.brethrenhq.xyz',
    technologies: ['Go', 'PostgreSQL', 'TypeScript', 'Next.js'],
    isPublic: true,
  });

  await upsertProject(member2Id, 'Craftsman Design Tokens', {
    source: 'figma',
    projectType: 'design',
    description: 'Multi-brand design token hierarchy built for high-contrast printed matter aesthetics and web readability.',
    demoUrl: 'https://www.figma.com/@kofimensah',
    technologies: ['Figma', 'Design Tokens', 'Tailwind CSS', 'CSS Variables'],
    isPublic: true,
  });

  await upsertProject(adminId, 'Grit — Git Workspace Auditor', {
    source: 'manual',
    projectType: 'cli',
    description: 'Terminal CLI tool for auditing untracked binary files and detecting secret leakage across repositories.',
    repoName: 'grit-cli',
    repoUrl: 'https://github.com/akwev/grit-cli',
    technologies: ['Rust', 'Git', 'CLI'],
    isPublic: true,
  });

  console.log('Seed completed successfully.');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
