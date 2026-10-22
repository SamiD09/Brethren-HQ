/**
 * Database Host Guards & Safety Checks
 * Protects production databases from accidental seeds, migrations, drops, truncates, or test runs.
 */

export interface DbHostInfo {
  hostname: string;
  endpointId: string;
  isNeon: boolean;
  isPooled: boolean;
  isProduction: boolean;
  knownBranch?: 'dev' | 'test' | 'main' | 'unknown';
}

const PRODUCTION_ENDPOINT_IDS = ['ep-raspy-wildflower-apfwiwux'];
const DEV_ENDPOINT_IDS = ['ep-twilight-meadow-ap0dfits'];
const TEST_ENDPOINT_IDS = ['ep-long-night-ap90vws9'];

/**
 * Safely parses the hostname and endpoint metadata from a database connection URI.
 * Passwords and sensitive parameters are never logged or stored.
 */
export function parseDbHost(connectionString?: string): DbHostInfo {
  const urlStr = connectionString || process.env.DATABASE_URL || '';
  if (!urlStr || urlStr.includes('dummy')) {
    return {
      hostname: 'localhost',
      endpointId: '',
      isNeon: false,
      isPooled: false,
      isProduction: false,
      knownBranch: 'unknown',
    };
  }

  try {
    const url = new URL(urlStr);
    const hostname = url.hostname;
    const isPooled = hostname.includes('-pooler');
    const isNeon = hostname.endsWith('.neon.tech') || hostname.includes('neon.database');

    // Extract endpoint ID if neon (e.g. ep-xyz-123456 from ep-xyz-123456-pooler...)
    let endpointId = '';
    if (isNeon) {
      const parts = hostname.split('.');
      endpointId = (parts[0] || '').replace('-pooler', '');
    }

    const isProduction =
      PRODUCTION_ENDPOINT_IDS.some((id) => hostname.includes(id)) ||
      (process.env.NODE_ENV === 'production' && !hostname.includes('localhost') && !hostname.includes('127.0.0.1'));

    let knownBranch: 'dev' | 'test' | 'main' | 'unknown' = 'unknown';
    if (DEV_ENDPOINT_IDS.some((id) => hostname.includes(id))) {
      knownBranch = 'dev';
    } else if (TEST_ENDPOINT_IDS.some((id) => hostname.includes(id))) {
      knownBranch = 'test';
    } else if (PRODUCTION_ENDPOINT_IDS.some((id) => hostname.includes(id))) {
      knownBranch = 'main';
    }

    return {
      hostname,
      endpointId,
      isNeon,
      isPooled,
      isProduction,
      knownBranch,
    };
  } catch {
    return {
      hostname: 'invalid-url',
      endpointId: '',
      isNeon: false,
      isPooled: false,
      isProduction: false,
      knownBranch: 'unknown',
    };
  }
}

/**
 * Checks whether a database hostname matches any pattern in the ALLOWED_DB_HOSTS list.
 * Supports exact hostnames and prefix/suffix wildcards (e.g. 'ep-twilight-meadow-ap0dfits*').
 */
export function isHostAllowlisted(hostname: string, allowedHostsConfig?: string): boolean {
  const rawList = allowedHostsConfig ?? process.env.ALLOWED_DB_HOSTS ?? '';
  if (!rawList.trim()) {
    return false;
  }

  const patterns = rawList
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);

  const targetHost = hostname.toLowerCase();

  return patterns.some((pattern) => {
    if (pattern === '*' || pattern === targetHost) {
      return true;
    }
    if (pattern.endsWith('*')) {
      const prefix = pattern.slice(0, -1);
      return targetHost.startsWith(prefix);
    }
    if (pattern.startsWith('*')) {
      const suffix = pattern.slice(1);
      return targetHost.endsWith(suffix);
    }
    return false;
  });
}

/**
 * Verifies that the targeted database host is permitted for the given operation.
 * Refuses execution if pointing at production or if the host is not allowlisted in ALLOWED_DB_HOSTS.
 */
export function assertDatabaseHostAllowed(purpose: string, connectionString?: string): void {
  const hostInfo = parseDbHost(connectionString);

  // 1. Strict production protection
  if (hostInfo.isProduction) {
    throw new Error(
      `[SECURITY VIOLATION] Execution of '${purpose}' is BLOCKED on production host '${hostInfo.hostname}'. Automated tests, seeds, and resets must only target dev/test branches.`
    );
  }

  // 2. Allowlist verification
  const allowed = isHostAllowlisted(hostInfo.hostname);
  if (!allowed) {
    const configured = process.env.ALLOWED_DB_HOSTS || '(none set)';
    throw new Error(
      `[DATABASE HOST GUARD] Host '${hostInfo.hostname}' is NOT allowlisted in ALLOWED_DB_HOSTS for operation '${purpose}'. Configured allowlist: ${configured}. Refusing execution.`
    );
  }
}

/**
 * Guards against destructive operations like drop table, truncate, or drizzle-kit push --force.
 */
export function assertDestructiveOperationAllowed(
  operation: 'drop' | 'truncate' | 'push --force' | 'reset' | string,
  connectionString?: string
): void {
  const hostInfo = parseDbHost(connectionString);

  if (hostInfo.isProduction) {
    throw new Error(
      `[FATAL DESTRUCTIVE GUARD] Prohibited attempt to execute '${operation}' against production database endpoint '${hostInfo.hostname}'. Aborted.`
    );
  }

  assertDatabaseHostAllowed(`destructive:${operation}`, connectionString);
}
