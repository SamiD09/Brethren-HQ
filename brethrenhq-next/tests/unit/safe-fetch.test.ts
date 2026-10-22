import { describe, it, expect } from 'vitest';
import {
  isBlockedIPv4,
  isBlockedIPv6,
  parseNumericIp,
  validateSafeUrl,
} from '@/server/safe-fetch';

describe('Safe Fetch SSRF Protection Suite', () => {
  describe('IPv4 Blocklist Verification', () => {
    it('Blocks loopback 127.0.0.1 and 127.0.0.0/8 subnet', () => {
      expect(isBlockedIPv4('127.0.0.1')).toBe(true);
      expect(isBlockedIPv4('127.1.2.3')).toBe(true);
      expect(isBlockedIPv4('127.255.255.255')).toBe(true);
    });

    it('Blocks cloud metadata endpoint 169.254.169.254 and link-local range', () => {
      expect(isBlockedIPv4('169.254.169.254')).toBe(true);
      expect(isBlockedIPv4('169.254.0.1')).toBe(true);
    });

    it('Blocks private RFC1918 ranges (10.x, 172.16-31.x, 192.168.x)', () => {
      expect(isBlockedIPv4('10.0.0.1')).toBe(true);
      expect(isBlockedIPv4('10.255.255.255')).toBe(true);
      expect(isBlockedIPv4('172.16.0.1')).toBe(true);
      expect(isBlockedIPv4('172.31.255.255')).toBe(true);
      expect(isBlockedIPv4('192.168.0.1')).toBe(true);
      expect(isBlockedIPv4('192.168.100.50')).toBe(true);
    });

    it('Blocks current network (0.0.0.0/8) and broadcast', () => {
      expect(isBlockedIPv4('0.0.0.0')).toBe(true);
      expect(isBlockedIPv4('0.1.2.3')).toBe(true);
    });

    it('Blocks carrier-grade NAT (100.64.0.0/10)', () => {
      expect(isBlockedIPv4('100.64.0.1')).toBe(true);
      expect(isBlockedIPv4('100.127.255.255')).toBe(true);
    });

    it('Allows legitimate public IPv4 addresses', () => {
      expect(isBlockedIPv4('8.8.8.8')).toBe(false);
      expect(isBlockedIPv4('1.1.1.1')).toBe(false);
      expect(isBlockedIPv4('104.21.5.19')).toBe(false);
    });
  });

  describe('IPv6 Blocklist Verification', () => {
    it('Blocks IPv6 loopback (::1) and unspecified (::)', () => {
      expect(isBlockedIPv6('::1')).toBe(true);
      expect(isBlockedIPv6('::')).toBe(true);
    });

    it('Blocks unique local addresses (fc00::/7)', () => {
      expect(isBlockedIPv6('fc00::1')).toBe(true);
      expect(isBlockedIPv6('fd12:3456:789a::1')).toBe(true);
    });

    it('Blocks link-local addresses (fe80::/10)', () => {
      expect(isBlockedIPv6('fe80::1')).toBe(true);
      expect(isBlockedIPv6('febf::abcd')).toBe(true);
    });

    it('Blocks IPv4-mapped IPv6 loopback and private addresses', () => {
      expect(isBlockedIPv6('::ffff:127.0.0.1')).toBe(true);
      expect(isBlockedIPv6('::ffff:169.254.169.254')).toBe(true);
      expect(isBlockedIPv6('::ffff:10.0.0.1')).toBe(true);
    });

    it('Allows legitimate public IPv6 addresses', () => {
      expect(isBlockedIPv6('2606:4700:4700::1111')).toBe(false);
      expect(isBlockedIPv6('2001:4860:4860::8888')).toBe(false);
    });
  });

  describe('Hostile IP Encoding & Evasion Tricks', () => {
    it('Detects decimal representation of 127.0.0.1 (2130706433)', () => {
      const decoded = parseNumericIp('2130706433');
      expect(decoded).toBe('127.0.0.1');
      expect(isBlockedIPv4(decoded!)).toBe(true);
    });

    it('Detects hexadecimal representation of 127.0.0.1 (0x7f000001)', () => {
      const decoded = parseNumericIp('0x7f000001');
      expect(decoded).toBe('127.0.0.1');
      expect(isBlockedIPv4(decoded!)).toBe(true);
    });

    it('Detects octal representation of 127.0.0.1 (0177.0.0.1)', () => {
      const decoded = parseNumericIp('0177.0.0.1');
      expect(decoded).toBe('127.0.0.1');
      expect(isBlockedIPv4(decoded!)).toBe(true);
    });
  });

  describe('validateSafeUrl Enforcements', () => {
    it('Rejects plain HTTP URLs (requires HTTPS)', async () => {
      await expect(validateSafeUrl('http://brethrenhq.xyz')).rejects.toThrow(/Only HTTPS/);
    });

    it('Rejects URLs with embedded credentials/userinfo', async () => {
      await expect(validateSafeUrl('https://admin:secret@brethrenhq.xyz')).rejects.toThrow(
        /Embedded credentials/,
      );
    });

    it('Rejects direct connection to 127.0.0.1', async () => {
      await expect(validateSafeUrl('https://127.0.0.1/admin')).rejects.toThrow(/Blocked IP/);
    });

    it('Rejects cloud metadata IP 169.254.169.254', async () => {
      await expect(validateSafeUrl('https://169.254.169.254/latest/meta-data/')).rejects.toThrow(
        /Blocked IP/,
      );
    });

    it('Rejects decimal IP evasion https://2130706433/', async () => {
      await expect(validateSafeUrl('https://2130706433/')).rejects.toThrow(/Blocked IP/);
    });
  });
});
