// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { Footer } from '@/components/shared/footer';
import { GET as getSecurityTxt } from '@/app/.well-known/security.txt/route';

describe('Phase 12: Legal Pages & Footer Navigation Suite', () => {
  it('Renders all required policy links in the footer', () => {
    const { container } = render(<Footer />);

    const links = Array.from(container.querySelectorAll('a')).map((a) => a.getAttribute('href'));

    expect(links).toContain('/projects');
    expect(links).toContain('/brothers');
    expect(links).toContain('/terms');
    expect(links).toContain('/privacy');
    expect(links).toContain('/rules');
    expect(links).toContain('/copyright');
    expect(links).toContain('/cookies');
    expect(links).toContain('/accessibility');
    expect(links).toContain('/security');
  });

  it('Verifies RFC 9116 compliant security.txt route output', async () => {
    const response = await getSecurityTxt();
    expect(response.status).toBe(200);
    const text = await response.text();

    expect(text).toContain('Contact: mailto:[LEGAL_SECURITY_EMAIL]');
    expect(text).toContain('Expires: 2027-10-31T00:00:00.000Z');
    expect(text).toContain('Policy: https://brethrenhq.xyz/security');
    expect(text).toContain('Canonical: https://brethrenhq.xyz/.well-known/security.txt');
  });
});
