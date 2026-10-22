import { describe, it, expect } from 'vitest';
import {
  encryptDjangoFernet,
  decryptDjangoFernet,
} from '@/server/fernet';
import {
  runDjangoMigration,
  parseCommaSeparated,
  slugify,
} from '../../scripts/migrate-from-django';

describe('Phase 8: Django Migration & Fernet Re-Encryption Suite', () => {
  const djangoSecret = 'django-insecure-brethrenhq-production-secret-key-12345';
  const sampleFigmaToken = 'figd_test_token_987654321_abcdef';

  describe('Django Fernet Token Decryption', () => {
    it('Encrypts and decrypts Fernet tokens matching Django specification', () => {
      const encryptedFernet = encryptDjangoFernet(sampleFigmaToken, djangoSecret);
      expect(encryptedFernet).toBeDefined();
      expect(encryptedFernet.startsWith('gAAAAA')).toBe(true); // Fernet tokens start with base64 0x80

      const decrypted = decryptDjangoFernet(encryptedFernet, djangoSecret);
      expect(decrypted).toBe(sampleFigmaToken);
    });

    it('Rejects tampered Fernet tokens via HMAC verification', () => {
      const encryptedFernet = encryptDjangoFernet(sampleFigmaToken, djangoSecret);
      const tampered = encryptedFernet.slice(0, -5) + 'AAAAA';
      expect(() => decryptDjangoFernet(tampered, djangoSecret)).toThrow(/HMAC/i);
    });

    it('Rejects decryption with an incorrect Django SECRET_KEY', () => {
      const encryptedFernet = encryptDjangoFernet(sampleFigmaToken, djangoSecret);
      expect(() => decryptDjangoFernet(encryptedFernet, 'wrong-secret-key')).toThrow(/HMAC/i);
    });
  });

  describe('Data Transformation Helpers', () => {
    it('Parses comma-separated strings into clean, trimmed arrays', () => {
      expect(parseCommaSeparated('TypeScript,  Next.js , PostgreSQL, ,  Go ')).toEqual([
        'TypeScript',
        'Next.js',
        'PostgreSQL',
        'Go',
      ]);
      expect(parseCommaSeparated('')).toEqual([]);
      expect(parseCommaSeparated(null)).toEqual([]);
    });

    it('Generates safe, clean URL slugs', () => {
      expect(slugify('Samuel Adekunle')).toBe('samuel-adekunle');
      expect(slugify('Special @#$ Characters & Co.')).toBe('special-characters-co');
      expect(slugify('   Trailing & Leading   ')).toBe('trailing-leading');
    });
  });

  describe('Full Dry-Run Migration Execution', () => {
    it('Executes dry-run migration cleanly without database writes', async () => {
      const encryptedFigmaAccess = encryptDjangoFernet(sampleFigmaToken, djangoSecret);

      const summary = await runDjangoMigration({
        dryRun: true,
        djangoSecretKey: djangoSecret,
        sourceData: {
          whitelist: [
            { email: 'brother1@craft.dev', notes: 'Founder' },
            { email: 'brother2@craft.dev', notes: 'Design lead' },
          ],
          users: [
            {
              id: 1,
              username: 'craftsman',
              email: 'craftsman@craft.dev',
              first_name: 'John',
              last_name: 'Craftsman',
              is_staff: true,
              profile: {
                bio: 'Building calm software.',
                role_title: 'Staff Engineer',
                skills: 'Go, Rust, PostgreSQL',
                avatar_url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
              },
            },
          ],
          projects: [
            {
              id: 101,
              user_id: 1,
              title: 'Distributed Queue',
              project_type: 'api',
              technologies: 'Rust, Raft, RocksDB',
              is_public: true,
            },
          ],
          figmaConnections: [
            {
              user_id: 1,
              access_token: encryptedFigmaAccess,
              figma_handle: 'john_craft',
            },
          ],
          figmaFiles: [
            {
              user_id: 1,
              file_key: 'figma_file_123',
              file_name: 'Workshop Design System',
            },
          ],
        },
      });

      expect(summary.dryRun).toBe(true);
      expect(summary.whitelistMigrated).toBe(2);
      expect(summary.usersProcessed).toBe(1);
      expect(summary.profilesCreated).toBe(1);
      expect(summary.projectsMigrated).toBe(1);
      expect(summary.figmaConnectionsReencrypted).toBe(1);
      expect(summary.figmaFilesMigrated).toBe(1);
      expect(summary.errors).toHaveLength(0);
    });
  });
});
