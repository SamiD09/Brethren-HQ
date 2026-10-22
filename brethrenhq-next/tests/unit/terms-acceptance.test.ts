import { describe, it, expect } from 'vitest';
import { CURRENT_TERMS_VERSION } from '@/lib/constants';

describe('Phase 12: Terms Acceptance & Version Gating Suite', () => {
  it('Verifies current terms version constant is defined as 2.0', () => {
    expect(CURRENT_TERMS_VERSION).toBe('2.0');
  });

  it('Evaluates when a user requires terms re-acceptance', () => {
    function needsTermsAcceptance(user: { termsVersion?: string | null; termsAcceptedAt?: Date | null }) {
      if (!user.termsAcceptedAt) return true;
      if (!user.termsVersion) return true;
      return user.termsVersion !== CURRENT_TERMS_VERSION;
    }

    // User with no accepted terms
    expect(needsTermsAcceptance({})).toBe(true);
    expect(needsTermsAcceptance({ termsVersion: '2.0', termsAcceptedAt: null })).toBe(true);

    // User with legacy v1.0 terms
    expect(needsTermsAcceptance({ termsVersion: '1.0', termsAcceptedAt: new Date() })).toBe(true);

    // User up-to-date with v2.0
    expect(needsTermsAcceptance({ termsVersion: '2.0', termsAcceptedAt: new Date() })).toBe(false);
  });
});
