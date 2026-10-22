import { describe, it, expect } from 'vitest';
import {
  toPublicProfile,
  toPublicProject,
  RawProfile,
  RawProject,
} from '@/server/privacy';

describe('Privacy Core Suite — toPublicProfile', () => {
  const sampleProfile: RawProfile = {
    id: 'prof-123',
    userId: 'user-ada',
    slug: 'ada-okafor',
    displayName: 'Ada Okafor',
    bio: 'Systems engineer',
    roleTitle: 'Developer',
    skills: ['TypeScript', 'Go', 'Postgres'],
    avatarUrl: 'https://res.cloudinary.com/brethren/avatar.jpg',
    location: 'Lagos, Nigeria',
    locationPublic: true,
    githubUrl: 'https://github.com/adaokafor',
    githubPublic: true,
    portfolioUrl: 'https://ada.dev',
    portfolioPublic: true,
    twitterUrl: 'https://twitter.com/adaokafor',
    twitterPublic: false, // Hidden
    linkedinUrl: 'https://linkedin.com/in/adaokafor',
    linkedinPublic: true,
    whatsappNumber: '+2348012345678',
    whatsappPublic: false, // Hidden by default
    contactEmail: 'contact@ada.dev',
    contactEmailPublic: false, // Hidden
    isPublic: true,
    showProjects: true,
  };

  it('Strips hidden contact fields for visitor viewers', () => {
    const result = toPublicProfile(sampleProfile, null);
    expect(result).not.toBeNull();
    expect(result?.githubUrl).toBe('https://github.com/adaokafor');
    expect(result?.portfolioUrl).toBe('https://ada.dev');
    // Hidden fields must be strictly null
    expect(result?.twitterUrl).toBeNull();
    expect(result?.whatsappNumber).toBeNull();
    expect(result?.contactEmail).toBeNull();
    expect(result?.isOwner).toBe(false);
  });

  it('Preserves all fields for the profile owner', () => {
    const ownerViewer = { userId: 'user-ada', role: 'member' };
    const result = toPublicProfile(sampleProfile, ownerViewer);
    expect(result).not.toBeNull();
    expect(result?.twitterUrl).toBe('https://twitter.com/adaokafor');
    expect(result?.whatsappNumber).toBe('+2348012345678');
    expect(result?.contactEmail).toBe('contact@ada.dev');
    expect(result?.isOwner).toBe(true);
  });

  it('Preserves all fields for an administrator', () => {
    const adminViewer = { userId: 'admin-user', role: 'admin' };
    const result = toPublicProfile(sampleProfile, adminViewer);
    expect(result).not.toBeNull();
    expect(result?.whatsappNumber).toBe('+2348012345678');
    expect(result?.contactEmail).toBe('contact@ada.dev');
  });

  it('Returns null when isPublic is false for visitors', () => {
    const privateProfile = { ...sampleProfile, isPublic: false };
    const visitorResult = toPublicProfile(privateProfile, null);
    expect(visitorResult).toBeNull();

    const otherMemberResult = toPublicProfile(privateProfile, { userId: 'user-other' });
    expect(otherMemberResult).toBeNull();
  });

  it('Allows owner to see their own private profile', () => {
    const privateProfile = { ...sampleProfile, isPublic: false };
    const ownerResult = toPublicProfile(privateProfile, { userId: 'user-ada' });
    expect(ownerResult).not.toBeNull();
    expect(ownerResult?.slug).toBe('ada-okafor');
  });

  it('Allows admin to inspect a private profile for moderation', () => {
    const privateProfile = { ...sampleProfile, isPublic: false };
    const adminResult = toPublicProfile(privateProfile, { userId: 'admin-user', role: 'admin' });
    expect(adminResult).not.toBeNull();
  });

  it('Returns null for deleted profiles', () => {
    const deletedProfile = { ...sampleProfile, deletedAt: new Date() };
    expect(toPublicProfile(deletedProfile, null)).toBeNull();
    expect(toPublicProfile(deletedProfile, { userId: 'user-ada' })).toBeNull();
  });
});

describe('Privacy Core Suite — toPublicProject', () => {
  const sampleProject: RawProject = {
    id: 'proj-456',
    ownerId: 'user-ada',
    source: 'github',
    projectType: 'web',
    title: 'Nexus Engine',
    description: 'Database query optimizer',
    repoName: 'nexus',
    repoUrl: 'https://github.com/ada/nexus',
    demoUrl: 'https://nexus.dev',
    technologies: ['Go', 'Postgres'],
    isPublic: true,
    createdAt: new Date(),
  };

  it('Returns public project for any visitor', () => {
    const result = toPublicProject(sampleProject, null);
    expect(result).not.toBeNull();
    expect(result?.title).toBe('Nexus Engine');
  });

  it('Hides private project from visitors and other members', () => {
    const privateProj: RawProject = { ...sampleProject, isPublic: false };
    expect(toPublicProject(privateProj, null)).toBeNull();
    expect(toPublicProject(privateProj, { userId: 'stranger-user' })).toBeNull();
  });

  it('Allows owner to view their private project', () => {
    const privateProj: RawProject = { ...sampleProject, isPublic: false };
    const result = toPublicProject(privateProj, { userId: 'user-ada' });
    expect(result).not.toBeNull();
    expect(result?.isPublic).toBe(false);
  });

  it('Allows admin to inspect private project', () => {
    const privateProj: RawProject = { ...sampleProject, isPublic: false };
    const result = toPublicProject(privateProj, { userId: 'admin-user', role: 'admin' });
    expect(result).not.toBeNull();
  });

  it('Returns null for soft-deleted projects', () => {
    const deletedProj: RawProject = { ...sampleProject, deletedAt: new Date() };
    expect(toPublicProject(deletedProj, null)).toBeNull();
    expect(toPublicProject(deletedProj, { userId: 'user-ada' })).toBeNull();
  });
});
