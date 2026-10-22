import { describe, it, expect } from 'vitest';
import {
  parseDbHost,
  isHostAllowlisted,
  assertDatabaseHostAllowed,
  assertDestructiveOperationAllowed,
} from '@/server/db/guards';

describe('Database Host Guards & Allowlist Suite', () => {
  const DEV_HOST = 'ep-twilight-meadow-ap0dfits-pooler.c-7.us-east-1.aws.neon.tech';
  const DEV_URL = `postgresql://user:secret@${DEV_HOST}/neondb?sslmode=require`;

  const TEST_HOST = 'ep-long-night-ap90vws9-pooler.c-7.us-east-1.aws.neon.tech';
  const TEST_URL = `postgresql://user:secret@${TEST_HOST}/neondb?sslmode=require`;

  const PROD_HOST = 'ep-raspy-wildflower-apfwiwux-pooler.c-7.us-east-1.aws.neon.tech';
  const PROD_URL = `postgresql://user:secret@${PROD_HOST}/neondb?sslmode=require`;

  it('Parses connection string and extracts metadata without exposing credentials', () => {
    const info = parseDbHost(DEV_URL);
    expect(info.hostname).toBe(DEV_HOST);
    expect(info.isNeon).toBe(true);
    expect(info.isPooled).toBe(true);
    expect(info.endpointId).toBe('ep-twilight-meadow-ap0dfits');
    expect(info.isProduction).toBe(false);
    expect(info.knownBranch).toBe('dev');
  });

  it('Identifies test branch endpoint correctly', () => {
    const info = parseDbHost(TEST_URL);
    expect(info.hostname).toBe(TEST_HOST);
    expect(info.knownBranch).toBe('test');
    expect(info.isProduction).toBe(false);
  });

  it('Flags production host correctly', () => {
    const info = parseDbHost(PROD_URL);
    expect(info.isProduction).toBe(true);
    expect(info.knownBranch).toBe('main');
  });

  it('Matches wildcard and exact patterns in allowlist', () => {
    const allowlist = 'ep-twilight-meadow-ap0dfits*,ep-long-night-ap90vws9*,localhost,127.0.0.1';

    expect(isHostAllowlisted(DEV_HOST, allowlist)).toBe(true);
    expect(isHostAllowlisted(TEST_HOST, allowlist)).toBe(true);
    expect(isHostAllowlisted('localhost', allowlist)).toBe(true);
    expect(isHostAllowlisted('127.0.0.1', allowlist)).toBe(true);

    // Unallowlisted host
    expect(isHostAllowlisted('ep-unknown-database-12345.neon.tech', allowlist)).toBe(false);
    expect(isHostAllowlisted(PROD_HOST, allowlist)).toBe(false);
  });

  it('Refuses execution if allowlist is empty or missing', () => {
    expect(isHostAllowlisted(DEV_HOST, '')).toBe(false);
    expect(isHostAllowlisted(DEV_HOST, '   ')).toBe(false);
  });

  it('Blocks execution on production database with security error', () => {
    expect(() => {
      assertDatabaseHostAllowed('seed', PROD_URL);
    }).toThrow(/BLOCKED on production host/i);
  });

  it('Blocks execution on non-allowlisted host with guard error', () => {
    const UNALLOWLISTED_URL = 'postgresql://user:secret@ep-stranger-risk-99999.neon.tech/db';
    expect(() => {
      assertDatabaseHostAllowed('seed', UNALLOWLISTED_URL);
    }).toThrow(/NOT allowlisted in ALLOWED_DB_HOSTS/i);
  });

  it('Allows execution when host matches allowlist', () => {
    const savedAllowlist = process.env.ALLOWED_DB_HOSTS;
    try {
      process.env.ALLOWED_DB_HOSTS = 'ep-twilight-meadow-ap0dfits*,ep-long-night-ap90vws9*';
      expect(() => {
        assertDatabaseHostAllowed('seed', DEV_URL);
      }).not.toThrow();

      expect(() => {
        assertDatabaseHostAllowed('test', TEST_URL);
      }).not.toThrow();
    } finally {
      process.env.ALLOWED_DB_HOSTS = savedAllowlist;
    }
  });

  it('Destructive guard blocks drop or truncate operations against production or unallowlisted hosts', () => {
    expect(() => {
      assertDestructiveOperationAllowed('drop', PROD_URL);
    }).toThrow(/prohibited attempt to execute 'drop' against production/i);

    expect(() => {
      assertDestructiveOperationAllowed('truncate', PROD_URL);
    }).toThrow(/prohibited attempt to execute 'truncate' against production/i);
  });
});
