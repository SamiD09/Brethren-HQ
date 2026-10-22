import { chromium, type Cookie } from '@playwright/test';

async function main() {
  console.log('Starting Playwright cookie and storage audit...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const routes = [
    '/',
    '/brothers',
    '/projects',
    '/login',
    '/privacy',
    '/terms',
    '/design',
    '/access-denied',
  ];

  const results: Record<
    string,
    {
      cookies: Cookie[];
      localStorage: Record<string, string>;
      sessionStorage: Record<string, string>;
    }
  > = {};

  for (const route of routes) {
    console.log(`Auditing route: ${route}`);
    await page.goto(`http://localhost:3000${route}`, { waitUntil: 'networkidle' });

    const cookies = await context.cookies();
    const storage = await page.evaluate(() => {
      const ls: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) ls[key] = localStorage.getItem(key) || '';
      }

      const ss: Record<string, string> = {};
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key) ss[key] = sessionStorage.getItem(key) || '';
      }

      return { localStorage: ls, sessionStorage: ss };
    });

    results[route] = {
      cookies,
      localStorage: storage.localStorage,
      sessionStorage: storage.sessionStorage,
    };
  }

  await browser.close();
  console.log('AUDIT RESULTS JSON:');
  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
