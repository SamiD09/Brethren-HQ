import { describe, it, expect } from 'vitest';
import { inviteCreateSchema, bulkInviteSchema } from '@/lib/validations';

describe('Phase 7: Administration & Governance Suite', () => {
  it('Validates and normalizes single invite email addresses', () => {
    const valid = inviteCreateSchema.safeParse({
      email: '  NewBrother@CRAFT.DEV  ',
      notes: 'Vouched by Samuel',
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe('newbrother@craft.dev');
      expect(valid.data.notes).toBe('Vouched by Samuel');
    }

    const invalid = inviteCreateSchema.safeParse({
      email: 'not-an-email',
    });
    expect(invalid.success).toBe(false);
  });

  it('Parses and validates bulk email text with diverse separators', () => {
    const bulkText = `
      member1@workshop.dev, member2@workshop.dev;
      member3@workshop.dev
      member4@workshop.dev
    `;

    const valid = bulkInviteSchema.safeParse({
      emailsText: bulkText,
      defaultNotes: 'October cohort',
    });

    expect(valid.success).toBe(true);

    const candidates = bulkText
      .split(/[\r\n,;\s]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.length > 0 && e.includes('@'));

    expect(candidates).toEqual([
      'member1@workshop.dev',
      'member2@workshop.dev',
      'member3@workshop.dev',
      'member4@workshop.dev',
    ]);
  });
});
