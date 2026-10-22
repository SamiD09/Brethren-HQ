import { describe, it, expect } from 'vitest';
import { generateCloudinarySignature } from '@/server/integrations/cloudinary';
import { profileUpdateSchema, projectSchema } from '@/lib/validations';

describe('Phase 5: Owner Flows & Cloudinary Upload Signing', () => {
  it('Generates a deterministic Cloudinary signature with sorted parameters', () => {
    const fixedTimestamp = 1700000000;
    const payload = generateCloudinarySignature({
      folder: 'brethren/avatars/user123',
      publicId: 'avatar_test',
      timestamp: fixedTimestamp,
    });

    expect(payload.signature).toBeDefined();
    expect(payload.signature).toHaveLength(40); // SHA-1 is 40 hex characters
    expect(payload.timestamp).toBe(fixedTimestamp);
    expect(payload.folder).toBe('brethren/avatars/user123');
    expect(payload.publicId).toBe('avatar_test');
  });

  it('Validates profile update schema correctly', () => {
    const valid = profileUpdateSchema.safeParse({
      displayName: 'Craftsman Brother',
      roleTitle: 'Software Architect',
      bio: 'Building calm and durable systems.',
      skills: ['TypeScript', 'PostgreSQL', 'Go'],
      location: 'London, UK',
      locationPublic: true,
      githubUrl: 'https://github.com/craftsman',
      githubPublic: true,
      portfolioUrl: 'https://craftsman.dev',
      portfolioPublic: true,
      isPublic: true,
      showProjects: true,
    });

    expect(valid.success).toBe(true);

    const invalidUrl = profileUpdateSchema.safeParse({
      displayName: 'Brother',
      githubUrl: 'http://insecure-site.com', // Must be HTTPS
    });

    expect(invalidUrl.success).toBe(false);
  });

  it('Validates project creation schema correctly', () => {
    const valid = projectSchema.safeParse({
      title: 'Distributed Log Engine',
      projectType: 'api',
      source: 'github',
      description: 'An append-only log engine over Lakebase Postgres.',
      demoUrl: 'https://demo.example.com',
      repoUrl: 'https://github.com/brethren/log-engine',
      technologies: ['TypeScript', 'Rust'],
      isPublic: true,
    });

    expect(valid.success).toBe(true);

    // Rejects empty title
    const invalidTitle = projectSchema.safeParse({
      title: '   ',
      projectType: 'web',
    });
    expect(invalidTitle.success).toBe(false);

    // Rejects non-HTTPS repoUrl
    const insecureRepo = projectSchema.safeParse({
      title: 'My Project',
      projectType: 'web',
      repoUrl: 'http://github.com/insecure',
    });
    expect(insecureRepo.success).toBe(false);
  });
});
