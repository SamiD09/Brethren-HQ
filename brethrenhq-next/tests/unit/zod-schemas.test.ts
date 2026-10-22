import { describe, it, expect } from 'vitest';
import { profileUpdateSchema, projectSchema, inviteCreateSchema } from '@/lib/validations';

describe('Zod Validation Schemas Suite', () => {
  describe('Profile Validation', () => {
    it('Validates a correct profile input', () => {
      const valid = {
        displayName: 'Ada Okafor',
        bio: 'Systems engineer with 10 years experience.',
        roleTitle: 'Full-Stack Developer',
        skills: ['TypeScript', 'Go', 'Postgres'],
        githubUrl: 'https://github.com/adaokafor',
        isPublic: true,
      };
      const res = profileUpdateSchema.safeParse(valid);
      expect(res.success).toBe(true);
    });

    it('Rejects bio exceeding 500 characters', () => {
      const invalid = {
        bio: 'a'.repeat(501),
      };
      const res = profileUpdateSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });

    it('Rejects more than 20 skills', () => {
      const invalid = {
        skills: Array.from({ length: 21 }, (_, i) => `Skill${i}`),
      };
      const res = profileUpdateSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });

    it('Rejects insecure HTTP URLs (enforces HTTPS)', () => {
      const invalid = {
        githubUrl: 'http://github.com/insecure',
      };
      const res = profileUpdateSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });
  });

  describe('Project Validation', () => {
    it('Validates a correct project input', () => {
      const valid = {
        title: 'BrethrenHQ',
        projectType: 'web',
        source: 'manual',
        description: 'Private portfolio and directory',
        repoUrl: 'https://github.com/brethren/brethrenhq',
        demoUrl: 'https://brethrenhq.xyz',
        technologies: ['Next.js', 'PostgreSQL', 'Tailwind'],
        isPublic: true,
      };
      const res = projectSchema.safeParse(valid);
      expect(res.success).toBe(true);
    });

    it('Rejects project without a title', () => {
      const invalid = {
        title: '',
        projectType: 'web',
      };
      const res = projectSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });

    it('Rejects description exceeding 1000 characters', () => {
      const invalid = {
        title: 'Big App',
        projectType: 'web',
        description: 'x'.repeat(1001),
      };
      const res = projectSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });

    it('Rejects insecure HTTP demo URL (must be HTTPS)', () => {
      const invalid = {
        title: 'App',
        projectType: 'web',
        demoUrl: 'http://insecure-demo.com',
      };
      const res = projectSchema.safeParse(invalid);
      expect(res.success).toBe(false);
    });
  });

  describe('Invite Validation', () => {
    it('Normalizes email to lowercase and validates format', () => {
      const res = inviteCreateSchema.safeParse({
        email: 'Ada.Okafor@BrethrenHQ.XYZ',
        notes: 'Core contributor',
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.email).toBe('ada.okafor@brethrenhq.xyz');
      }
    });

    it('Rejects malformed email string', () => {
      const res = inviteCreateSchema.safeParse({
        email: 'not-an-email',
      });
      expect(res.success).toBe(false);
    });
  });
});
