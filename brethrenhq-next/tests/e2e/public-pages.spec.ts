import { test, expect } from '@playwright/test';

test.describe('Public Navigation & Directory Pages', () => {
  test('Landing page renders hero, principles, and navigation links', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/BrethrenHQ/i);
    await expect(page.locator('h1')).toBeVisible();

    // Workshop principles
    await expect(page.locator('text=Craft over hype')).toBeVisible();
    await expect(page.locator('text=Vouched membership')).toBeVisible();
    await expect(page.locator('text=Real artifacts')).toBeVisible();

    // CTA buttons
    await expect(page.locator('a', { hasText: 'Browse projects' })).toBeVisible();
    await expect(page.locator('a', { hasText: 'View member directory' })).toBeVisible();
  });

  test('Brothers directory page renders ledger table and search', async ({ page }) => {
    await page.goto('/brothers');

    await expect(page).toHaveTitle(/Brothers/i);
    await expect(page.locator('h1')).toContainText('Directory of Brothers');
    await expect(page.locator('input[name="q"]')).toBeVisible();
  });

  test('Projects catalogue page renders search and type filter tabs', async ({ page }) => {
    await page.goto('/projects');

    await expect(page).toHaveTitle(/Projects/i);
    await expect(page.locator('h1')).toContainText('Projects & Prototypes');

    // Filter tabs
    await expect(page.locator('a', { hasText: 'All types' })).toBeVisible();
    await expect(page.locator('a', { hasText: 'GitHub' })).toBeVisible();
    await expect(page.locator('a', { hasText: 'Figma' })).toBeVisible();
    await expect(page.locator('a', { hasText: 'Manual' })).toBeVisible();
  });

  test('Legal pages render plain-spoken policies without hype', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page).toHaveTitle(/Privacy Policy/i);
    await expect(page.locator('h1')).toContainText('Privacy Policy');
    await expect(page.locator('text=surveillance cookies')).toBeVisible();

    await page.goto('/terms');
    await expect(page).toHaveTitle(/Terms of Use/i);
    await expect(page.locator('h1')).toContainText('Terms of Use');
  });

  test('Renders custom 404 page for missing routes', async ({ page }) => {
    await page.goto('/non-existent-page-path-12345');
    await expect(page.locator('text=Error 404')).toBeVisible();
    await expect(page.locator('a', { hasText: 'Return to home' })).toBeVisible();
  });
});
