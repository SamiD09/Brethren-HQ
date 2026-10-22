import { describe, it, expect } from 'vitest';
import { extractFigmaFileKey } from '@/server/integrations/figma';
import { checkEmbedAllowed, extractHtmlMetadata } from '@/server/integrations/metadata-scraper';

describe('Phase 6: Integrations Suite (Figma, GitHub, Metadata Scraper)', () => {
  describe('Figma URL extraction', () => {
    it('Extracts fileKey from legacy /file/ URLs', () => {
      const url = 'https://www.figma.com/file/abc123XYZ456/Design-System-2026?type=design';
      expect(extractFigmaFileKey(url)).toBe('abc123XYZ456');
    });

    it('Extracts fileKey from modern /design/ URLs', () => {
      const url = 'https://www.figma.com/design/def789UVW012/BrethrenHQ-Brand-Book';
      expect(extractFigmaFileKey(url)).toBe('def789UVW012');
    });

    it('Returns null for non-Figma or invalid URLs', () => {
      expect(extractFigmaFileKey('https://example.com/file/123')).toBeNull();
      expect(extractFigmaFileKey('https://figma.com/community/file/123')).toBeNull();
    });
  });

  describe('Embeddability header check (checkEmbedAllowed)', () => {
    it('Blocks embed when X-Frame-Options is DENY', () => {
      expect(checkEmbedAllowed({ 'x-frame-options': 'DENY' })).toBe(false);
      expect(checkEmbedAllowed({ 'x-frame-options': 'deny' })).toBe(false);
    });

    it('Blocks embed when X-Frame-Options is SAMEORIGIN', () => {
      expect(checkEmbedAllowed({ 'x-frame-options': 'SAMEORIGIN' })).toBe(false);
    });

    it('Blocks embed when Content-Security-Policy specifies restricted frame-ancestors', () => {
      expect(checkEmbedAllowed({ 'content-security-policy': "frame-ancestors 'self' https://app.example.com" })).toBe(false);
      expect(checkEmbedAllowed({ 'content-security-policy': "frame-ancestors 'none'" })).toBe(false);
    });

    it('Allows embed when no restrictive headers are present or wildcard is specified', () => {
      expect(checkEmbedAllowed({})).toBe(true);
      expect(checkEmbedAllowed({ 'content-security-policy': 'frame-ancestors *' })).toBe(true);
    });
  });

  describe('HTML Open Graph & Metadata extraction (extractHtmlMetadata)', () => {
    it('Extracts og:title, og:description, and og:image accurately', () => {
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Ignored HTML Title</title>
            <meta property="og:title" content="Craftsman Workshop Engine" />
            <meta property="og:description" content="A calm, append-only log engine." />
            <meta property="og:image" content="https://cdn.example.com/preview.png" />
          </head>
          <body>Hello</body>
        </html>
      `;

      const meta = extractHtmlMetadata(html);
      expect(meta.title).toBe('Craftsman Workshop Engine');
      expect(meta.description).toBe('A calm, append-only log engine.');
      expect(meta.image).toBe('https://cdn.example.com/preview.png');
    });

    it('Falls back to standard title and meta description when OG tags are absent', () => {
      const html = `
        <html>
          <head>
            <title>Standard Web Document</title>
            <meta name="description" content="Standard description content." />
          </head>
        </html>
      `;

      const meta = extractHtmlMetadata(html);
      expect(meta.title).toBe('Standard Web Document');
      expect(meta.description).toBe('Standard description content.');
      expect(meta.image).toBeUndefined();
    });
  });
});
