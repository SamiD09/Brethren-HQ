import { test, expect } from '@playwright/test';

test.describe('Profile & Project Interactive Controls', () => {
  test('Design tokens page renders in development environment', async ({ page }) => {
    await page.goto('/design');
    await expect(page.locator('h1').first()).toContainText('BrethrenHQ Design System');
  });

  test('Robots.txt contains sitemap and disallowed admin paths', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('Disallow: /admin/');
    expect(body).toContain('Disallow: /api/');
    expect(body).toContain('sitemap.xml');
  });

  test('Sitemap.xml contains main public routes', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('/brothers');
    expect(body).toContain('/projects');
    expect(body).toContain('/privacy');
  });
});
