import { test, expect } from '@playwright/test';

test.describe('Legal, Privacy & Compliance Verification', () => {
  test('Renders all legal pages with Version 2.0 and last updated dates', async ({ page }) => {
    test.setTimeout(60000);
    const pages = [
      { path: '/privacy', heading: 'Privacy Policy' },
      { path: '/terms', heading: 'Terms of Use' },
      { path: '/rules', heading: 'Acceptable Use & Guidelines' },
      { path: '/copyright', heading: 'Copyright & Takedown Policy' },
      { path: '/cookies', heading: 'Cookies & Storage Policy' },
      { path: '/accessibility', heading: 'Accessibility Statement' },
      { path: '/security', heading: 'Responsible Security Disclosure' },
    ];

    for (const p of pages) {
      await page.goto(p.path);
      await expect(page.locator('h1')).toContainText(p.heading);
      await expect(page.locator('text=Version 2.0')).toBeVisible();
      await expect(page.locator('text=October 2026')).toBeVisible();
    }
  });

  test('Sign-in screen displays 7-day session notice and terms agreement', async ({ page }) => {
    await page.goto('/login');
    await expect(
      page.locator('text=Signing in keeps you signed in on this device for 7 days')
    ).toBeVisible();
    await expect(
      page.locator('text=By continuing you agree to the')
    ).toBeVisible();
    await expect(page.locator('main a[href="/terms"]')).toBeVisible();
    await expect(page.locator('main a[href="/privacy"]')).toBeVisible();
  });

  test('Footer renders all policy links on desktop and mobile', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer.locator('a[href="/terms"]')).toBeVisible();
    await expect(footer.locator('a[href="/privacy"]')).toBeVisible();
    await expect(footer.locator('a[href="/rules"]')).toBeVisible();
    await expect(footer.locator('a[href="/copyright"]')).toBeVisible();
    await expect(footer.locator('a[href="/cookies"]')).toBeVisible();
    await expect(footer.locator('a[href="/accessibility"]')).toBeVisible();
    await expect(footer.locator('a[href="/security"]')).toBeVisible();
  });

  test('Security.txt is accessible and contains required directives', async ({ request }) => {
    const res = await request.get('/.well-known/security.txt');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('Contact: mailto:[LEGAL_SECURITY_EMAIL]');
    expect(body).toContain('Expires: 2027-10-31');
    expect(body).toContain('Policy: https://brethrenhq.xyz/security');
  });

  test('Pages render cleanly in both light and dark modes', async ({ page }) => {
    await page.goto('/privacy');
    // Default light mode
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    // Switch to dark mode
    await page.locator('button[aria-label="Dark theme"]').click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Switch back to light mode
    await page.locator('button[aria-label="Light theme"]').click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });
});
