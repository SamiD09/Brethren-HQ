import { test, expect } from '@playwright/test';

test.describe('Authentication & Whitelist Enforcement', () => {
  test('Renders the login page with OAuth options and honest workshop copy', async ({ page }) => {
    await page.goto('/login');

    await expect(page).toHaveTitle(/Sign in/i);
    await expect(page.locator('h1')).toContainText('Sign in to BrethrenHQ');

    // OAuth buttons presence
    await expect(page.locator('button', { hasText: 'Continue with GitHub' })).toBeVisible();
    await expect(page.locator('button', { hasText: 'Continue with Google' })).toBeVisible();
    await expect(page.locator('button', { hasText: 'Continue with Figma' })).toBeVisible();

    // Whitelist notice
    await expect(page.locator('text=invite whitelist')).toBeVisible();
  });

  test('Shows access denied page when unwhitelisted user attempts entry', async ({ page }) => {
    await page.goto('/access-denied');

    await expect(page).toHaveTitle(/Access Restricted/i);
    await expect(page.locator('h1')).toContainText('not on the member list');
    await expect(page.locator('a', { hasText: 'Return to home' })).toBeVisible();
  });

  test('Redirects unauthenticated user from protected profile edit route to login', async ({ page }) => {
    await page.goto('/profile/edit');
    await expect(page).toHaveURL(/\/login/);
  });

  test('Redirects unauthenticated visitor from /admin to login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });

  test('Displays clear plain-spoken message when redirected with auth error code', async ({ page }) => {
    await page.goto('/login?error=UNAUTHORIZED_EMAIL');
    await expect(page.locator('text=not on our member whitelist')).toBeVisible();
    await expect(page.locator('a', { hasText: 'View whitelist requirements' })).toBeVisible();
  });

  test('Shows revoked message when reason query param indicates revoked status', async ({ page }) => {
    await page.goto('/access-denied?reason=revoked');
    await expect(page.locator('h1')).toContainText('Member invite has been revoked');
  });
});
