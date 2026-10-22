import { db } from '../server/db';
import { user, profile, project, authorizedEmail } from '../server/db/schema';
import crypto from 'crypto';

async function seed() {
  console.log('Seeding development database for BrethrenHQ...');

  // 1. Authorized Emails
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@brethrenhq.xyz').trim().toLowerCase();
  const member1Email = 'ada.okafor@brethrenhq.xyz';
  const member2Email = 'kofi.mensah@brethrenhq.xyz';
  const pendingEmail = 'new.invitee@brethrenhq.xyz';

  await db
    .insert(authorizedEmail)
    .values([
      {
        id: crypto.randomUUID(),
        email: adminEmail,
        notes: 'Initial workshop administrator',
        status: 'active',
        acceptedAt: new Date(),
      },
      {
        id: crypto.randomUUID(),
        email: member1Email,
        notes: 'Full-stack systems engineer',
        status: 'active',
        acceptedAt: new Date(),
      },
      {
        id: crypto.randomUUID(),
        email: member2Email,
        notes: 'Product designer & design systems architect',
        status: 'active',
        acceptedAt: new Date(),
      },
      {
        id: crypto.randomUUID(),
        email: pendingEmail,
        notes: 'Invited by Ada Okafor for CLI tooling',
        status: 'pending',
      },
    ])
    .onConflictDoNothing();

  // 2. Users
  const adminId = crypto.randomUUID();
  const member1Id = crypto.randomUUID();
  const member2Id = crypto.randomUUID();

  await db
    .insert(user)
    .values([
      {
        id: adminId,
        name: 'Samuel Akwev',
        email: adminEmail,
        emailVerified: true,
        role: 'admin',
      },
      {
        id: member1Id,
        name: 'Ada Okafor',
        email: member1Email,
        emailVerified: true,
        role: 'member',
      },
      {
        id: member2Id,
        name: 'Kofi Mensah',
        email: member2Email,
        emailVerified: true,
        role: 'member',
      },
    ])
    .onConflictDoNothing();

  // 3. Profiles
  await db
    .insert(profile)
    .values([
      {
        id: crypto.randomUUID(),
        userId: adminId,
        slug: 'samuel-akwev',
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
      },
      {
        id: crypto.randomUUID(),
        userId: member1Id,
        slug: 'ada-okafor',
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
      },
      {
        id: crypto.randomUUID(),
        userId: member2Id,
        slug: 'kofi-mensah',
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
      },
    ])
    .onConflictDoNothing();

  // 4. Sample Projects
  await db
    .insert(project)
    .values([
      {
        id: crypto.randomUUID(),
        ownerId: member1Id,
        source: 'github',
        projectType: 'web',
        title: 'Nexus Query Optimizer',
        description: 'Postgres query analyzer and index recommendation engine written in Go and TypeScript.',
        repoName: 'nexus-query-optimizer',
        repoUrl: 'https://github.com/adaokafor/nexus-query-optimizer',
        demoUrl: 'https://nexus.brethrenhq.xyz',
        technologies: ['Go', 'PostgreSQL', 'TypeScript', 'Next.js'],
        isPublic: true,
      },
      {
        id: crypto.randomUUID(),
        ownerId: member2Id,
        source: 'figma',
        projectType: 'design',
        title: 'Craftsman Design Tokens',
        description: 'Multi-brand design token hierarchy built for high-contrast printed matter aesthetics and web readability.',
        demoUrl: 'https://www.figma.com/@kofimensah',
        technologies: ['Figma', 'Design Tokens', 'Tailwind CSS', 'CSS Variables'],
        isPublic: true,
      },
      {
        id: crypto.randomUUID(),
        ownerId: adminId,
        source: 'manual',
        projectType: 'cli',
        title: 'Grit — Git Workspace Auditor',
        description: 'Terminal CLI tool for auditing untracked binary files and detecting secret leakage across repositories.',
        repoName: 'grit-cli',
        repoUrl: 'https://github.com/akwev/grit-cli',
        technologies: ['Rust', 'Git', 'CLI'],
        isPublic: true,
      },
    ])
    .onConflictDoNothing();

  console.log('Seed completed successfully.');
}

seed()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
