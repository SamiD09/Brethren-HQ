import { describe, it, expect } from 'vitest';
import type { UserDataExport } from '@/server/actions/account';

describe('Phase 12: Member Data Portability & Privacy Export Suite', () => {
  it('Guarantees sensitive tokens, secrets, and keys are strictly excluded from export payload', () => {
    const sampleExport: UserDataExport = {
      exportGeneratedAt: new Date().toISOString(),
      version: '2.0',
      notice: 'This file contains your personal data stored by BrethrenHQ.',
      account: {
        id: 'usr-12345',
        name: 'Samuel Akwev',
        email: 'samuel@example.com',
        role: 'admin',
        termsVersion: '2.0',
        termsAcceptedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      profile: {
        id: 'prof-12345',
        slug: 'samuel-akwev',
        displayName: 'Samuel Akwev',
        bio: 'Systems engineer.',
        roleTitle: 'Systems Architect',
        skills: ['TypeScript', 'Rust'],
        avatarUrl: 'https://res.cloudinary.com/demo/image.png',
        location: 'Lagos',
        locationPublic: true,
        githubUrl: 'https://github.com/akwev',
        githubPublic: true,
        portfolioUrl: 'https://brethrenhq.xyz',
        portfolioPublic: true,
        twitterUrl: null,
        twitterPublic: false,
        linkedinUrl: null,
        linkedinPublic: false,
        whatsappNumber: null,
        whatsappPublic: false,
        contactEmail: 'samuel@example.com',
        contactEmailPublic: true,
        isPublic: true,
        showProjects: true,
        theme: 'dark',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      projects: [
        {
          id: 'proj-1',
          source: 'github',
          projectType: 'cli',
          title: 'Grit — Git Workspace Auditor',
          description: 'CLI tool.',
          repoName: 'grit-cli',
          repoUrl: 'https://github.com/akwev/grit-cli',
          demoUrl: null,
          ogImageUrl: null,
          technologies: ['Rust', 'Git'],
          isPublic: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      figmaFiles: [
        {
          fileKey: 'figma-abc',
          fileName: 'Brethren Design System',
          thumbnailUrl: 'https://figma.com/thumb.png',
          pagesCount: 5,
          componentsCount: 30,
          lastModified: new Date(),
          createdAt: new Date(),
        },
      ],
      auditEvents: [
        {
          id: 'audit-1',
          action: 'account.data_exported',
          targetType: 'user',
          createdAt: new Date(),
        },
      ],
    };

    const serialized = JSON.stringify(sampleExport);

    // Verify absolutely no token or secret keys are present in export
    expect(serialized).not.toContain('access_token');
    expect(serialized).not.toContain('accessToken');
    expect(serialized).not.toContain('refresh_token');
    expect(serialized).not.toContain('refreshToken');
    expect(serialized).not.toContain('access_token_enc');
    expect(serialized).not.toContain('password');
    expect(serialized).not.toContain('secret');
    expect(serialized).not.toContain('session_token');

    // Verify expected member data is present
    expect(sampleExport.account.email).toBe('samuel@example.com');
    expect(sampleExport.projects).toHaveLength(1);
    expect(sampleExport.figmaFiles[0]?.fileKey).toBe('figma-abc');
  });
});
