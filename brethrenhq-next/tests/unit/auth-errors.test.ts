import { describe, it, expect } from 'vitest';
import { getAuthErrorMessage, copy } from '@/lib/copy';

describe('Auth Error Mapping & Plain-Voice Copy Suite', () => {
  it('Maps UNAUTHORIZED_EMAIL to plain whitelist explanation', () => {
    const msg = getAuthErrorMessage('UNAUTHORIZED_EMAIL');
    expect(msg).toBe(copy.authErrors.UNAUTHORIZED_EMAIL);
    expect(msg).toContain('not on our member whitelist');
  });

  it('Maps USER_REVOKED to revoked explanation', () => {
    const msg = getAuthErrorMessage('USER_REVOKED');
    expect(msg).toBe(copy.authErrors.USER_REVOKED);
    expect(msg).toContain('revoked');
  });

  it('Maps ACCOUNT_ALREADY_LINKED to clear account collision message', () => {
    const msg = getAuthErrorMessage('ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER');
    expect(msg).toBe(copy.authErrors.ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER);
    expect(msg).toContain('already linked to another member profile');
  });

  it('Maps provider access denied / cancel to human message', () => {
    const msg = getAuthErrorMessage('access_denied');
    expect(msg).toBe(copy.authErrors.ACCESS_DENIED);
    expect(msg).toContain('cancelled');
  });

  it('Maps OAuth callback / token exchange errors to action advice', () => {
    const msg = getAuthErrorMessage('OAuthCallbackError');
    expect(msg).toBe(copy.authErrors.OAUTH_CALLBACK_ERROR);
    expect(msg).toContain('email is confirmed');
  });

  it('Maps state mismatch to expiration notice', () => {
    const msg = getAuthErrorMessage('state_mismatch');
    expect(msg).toBe(copy.authErrors.INVALID_STATE);
    expect(msg).toContain('expired');
  });

  it('Falls back to generic error when code is unknown or empty', () => {
    expect(getAuthErrorMessage(null)).toBe(copy.authErrors.GENERIC);
    expect(getAuthErrorMessage('')).toBe(copy.authErrors.GENERIC);
    expect(getAuthErrorMessage('UNKNOWN_CODE_XYZ')).toBe(copy.authErrors.GENERIC);
  });
});
