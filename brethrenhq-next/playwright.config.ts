import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { assertDatabaseHostAllowed } from './src/server/db/guards';

// Safety guard: ensure the targeted database for e2e tests is allowlisted and not production
const targetTestUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
if (targetTestUrl && !targetTestUrl.includes('dummy')) {
  assertDatabaseHostAllowed('playwright-e2e', targetTestUrl);
}

const testPort = process.env.PORT || '3000';
const testBaseUrl = process.env.PLAYWRIGHT_TEST_BASE_URL || `http://localhost:${testPort}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? 'dot' : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: testBaseUrl,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: testBaseUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    env: {
      NODE_ENV: 'test',
      // Injects the test branch pooled connection as DATABASE_URL for Playwright
      DATABASE_URL: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '',
      DATABASE_URL_UNPOOLED: process.env.TEST_DATABASE_URL_UNPOOLED || process.env.DATABASE_URL_UNPOOLED || '',
    },
  },
});
