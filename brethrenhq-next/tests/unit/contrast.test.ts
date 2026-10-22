import { describe, it, expect } from 'vitest';
import { COLOR_TOKENS } from '@/lib/constants';

function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return [r, g, b];
}

function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((val) => {
    const s = val / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(hex1: string, hex2: string): number {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const l1 = getLuminance(r1, g1, b1);
  const l2 = getLuminance(r2, g2, b2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Design System WCAG AA Contrast Verification', () => {
  describe('Light Theme Contrast', () => {
    const { light } = COLOR_TOKENS;

    it('Primary text (ink) on canvas (paper) exceeds 4.5:1', () => {
      const ratio = getContrastRatio(light.ink, light.paper);
      expect(ratio).toBeGreaterThanOrEqual(7.0); // Strict AAA level
    });

    it('Primary text (ink) on card (surface) exceeds 4.5:1', () => {
      const ratio = getContrastRatio(light.ink, light.surface);
      expect(ratio).toBeGreaterThanOrEqual(7.0);
    });

    it('Secondary text (muted) on paper meets WCAG AA (>= 4.5:1)', () => {
      const ratio = getContrastRatio(light.muted, light.paper);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Secondary text (muted) on surface meets WCAG AA (>= 4.5:1)', () => {
      const ratio = getContrastRatio(light.muted, light.surface);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Primary button text (surface) on primary button bg (ember) meets WCAG AA', () => {
      const ratio = getContrastRatio(light.surface, light.ember);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Moss button text (surface) on moss bg meets WCAG AA', () => {
      const ratio = getContrastRatio(light.surface, light.moss);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Danger text on paper meets WCAG AA (>= 4.5:1)', () => {
      const ratio = getContrastRatio(light.danger, light.paper);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe('Dark Theme Contrast', () => {
    const { dark } = COLOR_TOKENS;

    it('Primary text (ink) on canvas (paper) exceeds 4.5:1', () => {
      const ratio = getContrastRatio(dark.ink, dark.paper);
      expect(ratio).toBeGreaterThanOrEqual(7.0);
    });

    it('Primary text (ink) on card (surface) exceeds 4.5:1', () => {
      const ratio = getContrastRatio(dark.ink, dark.surface);
      expect(ratio).toBeGreaterThanOrEqual(7.0);
    });

    it('Secondary text (muted) on paper meets WCAG AA (>= 4.5:1)', () => {
      const ratio = getContrastRatio(dark.muted, dark.paper);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Secondary text (muted) on surface meets WCAG AA (>= 4.5:1)', () => {
      const ratio = getContrastRatio(dark.muted, dark.surface);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Ember text/accent on dark paper meets large/UI AA (>= 3.0:1)', () => {
      const ratio = getContrastRatio(dark.ember, dark.paper);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Moss text on dark paper meets WCAG AA (>= 4.5:1)', () => {
      const ratio = getContrastRatio(dark.moss, dark.paper);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('Danger text on dark paper meets WCAG AA (>= 4.5:1)', () => {
      const ratio = getContrastRatio(dark.danger, dark.paper);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  });
});
