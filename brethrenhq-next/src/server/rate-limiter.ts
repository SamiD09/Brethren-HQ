interface RateLimitEntry {
  timestamps: number[];
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Cleanup stale entries every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitMap.entries()) {
      // Keep only timestamps within the last hour
      entry.timestamps = entry.timestamps.filter((ts) => now - ts < 3600000);
      if (entry.timestamps.length === 0) {
        rateLimitMap.delete(key);
      }
    }
  }, 300000);
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

/**
 * Sliding-window rate limiter for sensitive actions and routes.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const cutoff = now - windowMs;

  let entry = rateLimitMap.get(key);
  if (!entry) {
    entry = { timestamps: [] };
    rateLimitMap.set(key, entry);
  }

  // Remove timestamps outside the sliding window
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0];
    const resetSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return {
      success: false,
      limit,
      remaining: 0,
      resetSeconds,
    };
  }

  entry.timestamps.push(now);
  return {
    success: true,
    limit,
    remaining: limit - entry.timestamps.length,
    resetSeconds: windowSeconds,
  };
}

export function rateLimitUploads(identifier: string): RateLimitResult {
  return checkRateLimit(`upload:${identifier}`, 15, 3600); // 15 uploads per hour
}

export function rateLimitPreviews(identifier: string): RateLimitResult {
  return checkRateLimit(`preview:${identifier}`, 20, 60); // 20 preview fetches per minute
}

export function rateLimitGitHub(identifier: string): RateLimitResult {
  return checkRateLimit(`github:${identifier}`, 15, 60); // 15 GitHub API calls per minute
}

export function rateLimitAuth(identifier: string): RateLimitResult {
  return checkRateLimit(`auth:${identifier}`, 10, 60); // 10 auth attempts per minute
}

export function rateLimitDataExport(identifier: string): RateLimitResult {
  return checkRateLimit(`export:${identifier}`, 5, 3600); // 5 data exports per hour
}

export function rateLimitReports(identifier: string): RateLimitResult {
  return checkRateLimit(`report:${identifier}`, 10, 3600); // 10 reports per hour
}
