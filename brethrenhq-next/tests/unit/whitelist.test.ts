import { describe, it, expect } from 'vitest';

interface WhitelistRecord {
  id: string;
  email: string;
  status: 'pending' | 'active' | 'revoked';
  acceptedAt?: Date | null;
}

// In-memory model of checkEmailWhitelist and activateInvite for deterministic unit testing
function evaluateWhitelist(
  email: string,
  table: WhitelistRecord[],
): { allowed: boolean; reason?: string; status?: string } {
  if (!email || !email.trim()) {
    return { allowed: false, reason: 'not_whitelisted' };
  }

  const normalized = email.trim().toLowerCase();
  const record = table.find((r) => r.email.toLowerCase() === normalized);

  if (!record) {
    return { allowed: false, reason: 'not_whitelisted' };
  }

  if (record.status === 'revoked') {
    return { allowed: false, reason: 'revoked' };
  }

  return { allowed: true, status: record.status };
}

function executeActivation(email: string, table: WhitelistRecord[]): WhitelistRecord[] {
  const normalized = email.trim().toLowerCase();
  return table.map((r) => {
    if (r.email.toLowerCase() === normalized && r.status === 'pending') {
      return { ...r, status: 'active', acceptedAt: new Date() };
    }
    return r;
  });
}

describe('Invite Whitelist Verification Suite', () => {
  const mockDatabase: WhitelistRecord[] = [
    { id: '1', email: 'brother.ada@brethrenhq.xyz', status: 'active' },
    { id: '2', email: 'brother.kofi@brethrenhq.xyz', status: 'pending' },
    { id: '3', email: 'ex.member@brethrenhq.xyz', status: 'revoked' },
  ];

  it('Allows an active whitelisted email', () => {
    const result = evaluateWhitelist('brother.ada@brethrenhq.xyz', mockDatabase);
    expect(result.allowed).toBe(true);
    expect(result.status).toBe('active');
  });

  it('Performs strict case-insensitive email matching', () => {
    const result = evaluateWhitelist('BroTheR.Ada@BrethrenHQ.XYZ', mockDatabase);
    expect(result.allowed).toBe(true);
    expect(result.status).toBe('active');
  });

  it('Allows a pending invite', () => {
    const result = evaluateWhitelist('brother.kofi@brethrenhq.xyz', mockDatabase);
    expect(result.allowed).toBe(true);
    expect(result.status).toBe('pending');
  });

  it('Blocks an unauthorized email not present in whitelist', () => {
    const result = evaluateWhitelist('uninvited.stranger@gmail.com', mockDatabase);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe('not_whitelisted');
  });

  it('Blocks a revoked invite and reports revoked status', () => {
    const result = evaluateWhitelist('ex.member@brethrenhq.xyz', mockDatabase);
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe('revoked');
  });

  it('Rejects blank, whitespace-only, or non-string inputs', () => {
    expect(evaluateWhitelist('', mockDatabase).allowed).toBe(false);
    expect(evaluateWhitelist('   ', mockDatabase).allowed).toBe(false);
    expect(evaluateWhitelist(undefined as unknown as string, mockDatabase).allowed).toBe(false);
  });

  it('Trims leading and trailing whitespace around valid emails', () => {
    const result = evaluateWhitelist('   brother.ada@brethrenhq.xyz   ', mockDatabase);
    expect(result.allowed).toBe(true);
    expect(result.status).toBe('active');
  });

  it('Transitions a pending invite to active and records acceptedAt', () => {
    const updated = executeActivation('BROTHER.KOFI@BRETHRENHQ.XYZ', mockDatabase);
    const kofi = updated.find((r) => r.id === '2');
    expect(kofi?.status).toBe('active');
    expect(kofi?.acceptedAt).toBeInstanceOf(Date);
  });
});
