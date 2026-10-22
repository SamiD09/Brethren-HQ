import dns from 'dns';
import https from 'https';
import { URL } from 'url';

export interface SafeFetchOptions {
  timeoutMs?: number;
  maxSizeBytes?: number;
  maxRedirects?: number;
  headers?: Record<string, string>;
}

export interface SafeFetchResult {
  statusCode: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  finalUrl: string;
}

/**
 * Checks if an IPv4 address falls into any blocked/private/reserved range.
 */
export function isBlockedIPv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
    return true; // Malformed is blocked
  }

  const [a, b, c, _d] = parts;

  // 0.0.0.0/8 (Current network)
  if (a === 0) return true;

  // 10.0.0.0/8 (Private)
  if (a === 10) return true;

  // 100.64.0.0/10 (Carrier-grade NAT)
  if (a === 100 && b >= 64 && b <= 127) return true;

  // 127.0.0.0/8 (Loopback)
  if (a === 127) return true;

  // 169.254.0.0/16 (Link-local & Cloud metadata: 169.254.169.254)
  if (a === 169 && b === 254) return true;

  // 172.16.0.0/12 (Private: 172.16.0.0 - 172.31.255.255)
  if (a === 172 && b >= 16 && b <= 31) return true;

  // 192.0.0.0/24 (IETF assignments)
  if (a === 192 && b === 0 && c === 0) return true;

  // 192.0.2.0/24 (TEST-NET-1)
  if (a === 192 && b === 0 && c === 2) return true;

  // 192.168.0.0/16 (Private)
  if (a === 192 && b === 168) return true;

  // 198.18.0.0/15 (Benchmarking)
  if (a === 198 && (b === 18 || b === 19)) return true;

  // 198.51.100.0/24 (TEST-NET-2)
  if (a === 198 && b === 51 && c === 100) return true;

  // 203.0.113.0/24 (TEST-NET-3)
  if (a === 203 && b === 0 && c === 113) return true;

  // 224.0.0.0/4 (Multicast: 224-239)
  if (a >= 224 && a <= 239) return true;

  // 240.0.0.0/4 (Reserved / Future use: 240-255)
  if (a >= 240) return true;

  return false;
}

/**
 * Checks if an IPv6 address falls into any blocked/private/reserved range.
 */
export function isBlockedIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();

  // Loopback (::1) and Unspecified (::)
  if (normalized === '::1' || normalized === '::') return true;

  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (normalized.includes('::ffff:')) {
    const parts = normalized.split('::ffff:');
    const suffix = parts[parts.length - 1];
    if (suffix.includes('.')) {
      return isBlockedIPv4(suffix);
    }
  }

  // Unique local addresses (fc00::/7 -> fc00:: through fdff::)
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;

  // Link-local addresses (fe80::/10 -> fe80:: through febf::)
  if (
    normalized.startsWith('fe8') ||
    normalized.startsWith('fe9') ||
    normalized.startsWith('fea') ||
    normalized.startsWith('feb')
  ) {
    return true;
  }

  // Multicast (ff00::/8)
  if (normalized.startsWith('ff')) return true;

  // Discard / documentation (100::/64, 2001:db8::/32)
  if (normalized.startsWith('100:') || normalized.startsWith('2001:db8:')) return true;

  return false;
}

/**
 * Detects numeric/octal/hex/decimal IP representations in hostnames (e.g. 2130706433 or 0x7f000001).
 */
export function parseNumericIp(hostname: string): string | null {
  // Pure integer (decimal IP e.g. 2130706433)
  if (/^\d+$/.test(hostname)) {
    const num = parseInt(hostname, 10);
    if (num >= 0 && num <= 4294967295) {
      const b1 = (num >>> 24) & 255;
      const b2 = (num >>> 16) & 255;
      const b3 = (num >>> 8) & 255;
      const b4 = num & 255;
      return `${b1}.${b2}.${b3}.${b4}`;
    }
  }

  // Hexadecimal IP (e.g. 0x7f000001)
  if (/^0x[0-9a-fA-F]+$/.test(hostname)) {
    const num = parseInt(hostname, 16);
    if (num >= 0 && num <= 4294967295) {
      const b1 = (num >>> 24) & 255;
      const b2 = (num >>> 16) & 255;
      const b3 = (num >>> 8) & 255;
      const b4 = num & 255;
      return `${b1}.${b2}.${b3}.${b4}`;
    }
  }

  // Dotted notation with octal/hex segments (e.g. 0177.0.0.1 or 0x7f.0.0.1)
  if (/^[0-9a-fA-FxX.]+$/.test(hostname) && hostname.includes('.')) {
    const parts = hostname.split('.');
    if (parts.length === 4) {
      const parsedParts: number[] = [];
      for (const p of parts) {
        let val: number;
        if (p.startsWith('0x') || p.startsWith('0X')) {
          val = parseInt(p, 16);
        } else if (p.startsWith('0') && p.length > 1 && !isNaN(Number(p))) {
          val = parseInt(p, 8);
        } else {
          val = parseInt(p, 10);
        }
        if (isNaN(val) || val < 0 || val > 255) return null;
        parsedParts.push(val);
      }
      return parsedParts.join('.');
    }
  }

  return null;
}

/**
 * Validates whether a target URL is safe for outbound server fetching.
 * Returns the resolved IP address if safe; throws an error if unsafe.
 */
export async function validateSafeUrl(rawUrl: string): Promise<{ parsedUrl: URL; pinnedIp: string }> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new Error('SSRF_ERROR: Invalid URL format');
  }

  // 1. HTTPS only
  if (parsedUrl.protocol !== 'https:') {
    throw new Error('SSRF_ERROR: Only HTTPS requests are allowed');
  }

  // 2. Reject userinfo tricks (e.g. https://legit.com@127.0.0.1)
  if (parsedUrl.username || parsedUrl.password) {
    throw new Error('SSRF_ERROR: Embedded credentials in URL are prohibited');
  }

  const hostname = parsedUrl.hostname.toLowerCase();

  // 3. Check for numeric IP tricks
  const numericIp = parseNumericIp(hostname);
  if (numericIp) {
    if (isBlockedIPv4(numericIp)) {
      throw new Error(`SSRF_ERROR: Blocked IP address: ${numericIp}`);
    }
    return { parsedUrl, pinnedIp: numericIp };
  }

  // 4. Check for direct IP literal
  if (isBlockedIPv4(hostname) || isBlockedIPv6(hostname)) {
    throw new Error(`SSRF_ERROR: Blocked IP address: ${hostname}`);
  }

  // 5. DNS Resolution with IP Pinning
  let addresses: dns.LookupAddress[];
  try {
    addresses = await dns.promises.lookup(hostname, { all: true });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : 'DNS lookup failed';
    throw new Error(`SSRF_ERROR: DNS resolution failed: ${errMsg}`);
  }

  if (!addresses || addresses.length === 0) {
    throw new Error('SSRF_ERROR: Hostname could not be resolved');
  }

  for (const addr of addresses) {
    if (addr.family === 4 && isBlockedIPv4(addr.address)) {
      throw new Error(`SSRF_ERROR: Hostname resolves to private/blocked IPv4 address: ${addr.address}`);
    }
    if (addr.family === 6 && isBlockedIPv6(addr.address)) {
      throw new Error(`SSRF_ERROR: Hostname resolves to private/blocked IPv6 address: ${addr.address}`);
    }
  }

  // Pin the first validated IP address to prevent DNS rebinding
  const pinnedIp = addresses[0].address;
  return { parsedUrl, pinnedIp };
}

/**
 * Executes a hardened outbound HTTPS request with DNS pinning, size capping, and redirect verification.
 */
export async function safeFetch(
  targetUrl: string,
  options: SafeFetchOptions = {},
): Promise<SafeFetchResult> {
  const timeoutMs = options.timeoutMs ?? 10000;
  const maxSizeBytes = options.maxSizeBytes ?? 2 * 1024 * 1024; // 2MB cap
  const maxRedirects = options.maxRedirects ?? 3;

  let currentUrl = targetUrl;
  let redirectsCount = 0;

  while (redirectsCount <= maxRedirects) {
    const { parsedUrl, pinnedIp } = await validateSafeUrl(currentUrl);

    const result = await new Promise<SafeFetchResult>((resolve, reject) => {
      let isSettled = false;

      const reqOptions: https.RequestOptions = {
        hostname: pinnedIp, // Connect directly to verified pinned IP (prevents DNS rebinding)
        port: parsedUrl.port ? parseInt(parsedUrl.port, 10) : 443,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'GET',
        headers: {
          Host: parsedUrl.hostname, // Pass original hostname for SNI and virtual hosting
          'User-Agent': 'Mozilla/5.0 (compatible; BrethrenHQ/2.0; +https://brethrenhq.xyz)',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          ...options.headers,
        },
        timeout: timeoutMs,
        // Server certificate verification must match the original hostname, not the pinned IP
        servername: parsedUrl.hostname,
      };

      const req = https.request(reqOptions, (res) => {
        const statusCode = res.statusCode || 200;

        // Handle redirects
        if ([301, 302, 303, 307, 308].includes(statusCode) && res.headers.location) {
          const redirectTarget = new URL(res.headers.location, currentUrl).toString();
          req.destroy();
          resolve({
            statusCode,
            statusText: res.statusMessage || '',
            headers: (res.headers as Record<string, string>) || {},
            body: redirectTarget,
            finalUrl: currentUrl,
          });
          return;
        }

        let totalBytes = 0;
        const chunks: Buffer[] = [];

        res.on('data', (chunk: Buffer) => {
          totalBytes += chunk.length;
          if (totalBytes > maxSizeBytes) {
            req.destroy();
            if (!isSettled) {
              isSettled = true;
              reject(new Error(`SSRF_ERROR: Response size exceeded maximum limit of ${maxSizeBytes} bytes`));
            }
            return;
          }
          chunks.push(chunk);
        });

        res.on('end', () => {
          if (!isSettled) {
            isSettled = true;
            const body = Buffer.concat(chunks).toString('utf-8');
            resolve({
              statusCode,
              statusText: res.statusMessage || '',
              headers: (res.headers as Record<string, string>) || {},
              body,
              finalUrl: currentUrl,
            });
          }
        });

        res.on('error', (err) => {
          if (!isSettled) {
            isSettled = true;
            reject(err);
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        if (!isSettled) {
          isSettled = true;
          reject(new Error(`SSRF_ERROR: Request timed out after ${timeoutMs}ms`));
        }
      });

      req.on('error', (err) => {
        if (!isSettled) {
          isSettled = true;
          reject(err);
        }
      });

      req.end();
    });

    if ([301, 302, 303, 307, 308].includes(result.statusCode)) {
      redirectsCount++;
      if (redirectsCount > maxRedirects) {
        throw new Error('SSRF_ERROR: Too many redirects');
      }
      currentUrl = result.body; // The redirect URL
      continue;
    }

    return result;
  }

  throw new Error('SSRF_ERROR: Maximum redirect limit reached');
}
