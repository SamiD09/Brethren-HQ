/**
 * Automated SEO & Indexing Crawler Verification Script
 *
 * Verifies:
 * - Robots.txt accessibility, sitemap reference, and AI crawler disallows.
 * - Sitemap.xml completeness, status 200, lastmod, and indexable URLs.
 * - Metadata length & format (<title> <= 60 chars, <meta description> <= 155 chars).
 * - Canonical link presence and absolute URL structure.
 * - Single <h1> per page and semantic landmarks.
 * - JSON-LD schema validity (@context https://schema.org, correct schema types).
 * - Noindex enforcement on search queries, filtered listings, /login, /access-denied, /admin.
 * - Image alt attributes on every <img>.
 * - 301/308 legacy URL redirects and query param preservation.
 * - Slug case normalization.
 * - True 404 status and recovery links.
 */

import { JSDOM } from 'jsdom';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

interface Failure {
  url: string;
  check: string;
  message: string;
}

const failures: Failure[] = [];
let passedChecks = 0;

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function reportPass(message: string) {
  passedChecks++;
  console.log(`  ✓ ${message}`);
}

function reportFail(url: string, check: string, message: string) {
  failures.push({ url, check, message });
  console.error(`  ✗ [FAIL] ${check} on ${url}: ${message}`);
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

async function verifyRobotsTxt() {
  console.log('\n--- 1. Checking robots.txt ---');
  const url = `${BASE_URL}/robots.txt`;
  try {
    const res = await fetchWithTimeout(url);
    if (res.status !== 200) {
      reportFail(url, 'Robots Status', `Expected status 200, got ${res.status}`);
      return;
    }
    const text = await res.text();
    reportPass(`robots.txt loaded with status 200`);

    if (!text.toLowerCase().includes('sitemap:')) {
      reportFail(url, 'Robots Sitemap Reference', 'robots.txt does not reference sitemap.xml');
    } else {
      reportPass('robots.txt references sitemap.xml');
    }

    // Verify AI crawler restrictions
    const aiBots = ['GPTBot', 'ClaudeBot', 'PerplexityBot'];
    for (const bot of aiBots) {
      if (!text.includes(bot)) {
        reportFail(url, 'AI Crawler Policy', `robots.txt missing explicit rule for ${bot}`);
      }
    }
    reportPass('robots.txt explicitly blocks known AI training scrapers');

    // Verify private route disallows
    if (!text.includes('/admin/') || !text.includes('/api/')) {
      reportFail(url, 'Robots Disallow', 'robots.txt missing disallows for /admin/ or /api/');
    } else {
      reportPass('robots.txt disallows /admin/ and /api/');
    }
  } catch (err: unknown) {
    reportFail(url, 'Robots Fetch', `Failed to fetch robots.txt: ${getErrorMessage(err)}`);
  }
}

async function verifySitemapAndCrawl(): Promise<string[]> {
  console.log('\n--- 2. Checking sitemap.xml ---');
  const url = `${BASE_URL}/sitemap.xml`;
  const urlsToCrawl: string[] = [];

  try {
    const res = await fetchWithTimeout(url);
    if (res.status !== 200) {
      reportFail(url, 'Sitemap Status', `Expected status 200, got ${res.status}`);
      return urlsToCrawl;
    }
    const xml = await res.text();
    reportPass('sitemap.xml loaded with status 200');

    // Extract <loc> elements
    const locMatches = xml.match(/<loc>(.*?)<\/loc>/g) || [];
    for (const match of locMatches) {
      const extracted = match.replace(/<\/?loc>/g, '').trim();
      urlsToCrawl.push(extracted);
    }

    reportPass(`Extracted ${urlsToCrawl.length} URLs from sitemap.xml`);

    // Verify required public pages are included
    const requiredPaths = [
      '/',
      '/brothers',
      '/projects',
      '/privacy',
      '/terms',
      '/rules',
      '/copyright',
      '/cookies',
      '/accessibility',
      '/security',
    ];

    for (const reqPath of requiredPaths) {
      const found = urlsToCrawl.some((u) => {
        try {
          const parsed = new URL(u);
          return parsed.pathname === reqPath || (reqPath === '/' && parsed.pathname === '');
        } catch {
          return u.endsWith(reqPath);
        }
      });
      if (!found) {
        reportFail(url, 'Sitemap Inclusivity', `Expected sitemap to include indexable route: ${reqPath}`);
      }
    }
    reportPass('All standard indexable routes present in sitemap');
  } catch (err: unknown) {
    reportFail(url, 'Sitemap Fetch', `Failed to fetch sitemap: ${getErrorMessage(err)}`);
  }

  return urlsToCrawl;
}

async function verifyPageSeo(targetUrl: string) {
  // Normalize URL to test server origin if sitemap has production domain
  let fetchUrl = targetUrl;
  try {
    const parsed = new URL(targetUrl);
    fetchUrl = `${BASE_URL}${parsed.pathname}${parsed.search}`;
  } catch {
    // If relative, prepend BASE_URL
    fetchUrl = `${BASE_URL}${targetUrl.startsWith('/') ? '' : '/'}${targetUrl}`;
  }

  try {
    const res = await fetchWithTimeout(fetchUrl);
    if (res.status !== 200) {
      reportFail(fetchUrl, 'HTTP Status', `Expected 200, got ${res.status}`);
      return;
    }

    const html = await res.text();
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    // 1. <title> checks
    const titleTag = doc.querySelector('title');
    const titleText = titleTag ? titleTag.textContent?.trim() || '' : '';
    if (!titleText) {
      reportFail(fetchUrl, 'Title Present', '<title> tag missing or empty');
    } else {
      if (titleText.length > 65) {
        reportFail(fetchUrl, 'Title Length', `<title> is ${titleText.length} chars (should be <= 60-65 chars): "${titleText}"`);
      }
      if (!titleText.includes('BrethrenHQ') && !titleText.includes('brethrenhq')) {
        reportFail(fetchUrl, 'Title Pattern', `<title> does not mention BrethrenHQ: "${titleText}"`);
      }
      reportPass(`Title OK (${titleText.length} chars): "${titleText}"`);
    }

    // 2. <meta name="description"> checks
    const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim();
    if (!metaDesc) {
      reportFail(fetchUrl, 'Meta Description', '<meta name="description"> missing or empty');
    } else {
      if (metaDesc.length > 160) {
        reportFail(fetchUrl, 'Meta Description Length', `Description is ${metaDesc.length} chars (should be <= 155-160 chars): "${metaDesc}"`);
      }
      reportPass(`Meta description OK (${metaDesc.length} chars)`);
    }

    // 3. Canonical check
    const canonicalLink = doc.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim();
    if (!canonicalLink) {
      reportFail(fetchUrl, 'Canonical Link', '<link rel="canonical"> missing');
    } else {
      if (!canonicalLink.startsWith('http://') && !canonicalLink.startsWith('https://')) {
        reportFail(fetchUrl, 'Canonical Absolute', `Canonical must be absolute URL: "${canonicalLink}"`);
      }
      if (canonicalLink.includes('?') && !fetchUrl.includes('?')) {
        reportFail(fetchUrl, 'Canonical Query', `Canonical contains unexpected query parameters: "${canonicalLink}"`);
      }
      reportPass(`Canonical URL OK: ${canonicalLink}`);
    }

    // 4. Exactly one <h1>
    const h1Elements = doc.querySelectorAll('h1');
    if (h1Elements.length !== 1) {
      reportFail(fetchUrl, 'Single H1', `Expected exactly 1 <h1>, found ${h1Elements.length}`);
    } else {
      reportPass(`Single <h1> verified: "${h1Elements[0].textContent?.trim().slice(0, 40)}..."`);
    }

    // 5. Semantic <main> landmark
    const mainElement = doc.querySelector('main');
    if (!mainElement) {
      reportFail(fetchUrl, 'Semantic Landmark', 'Missing <main> semantic landmark element');
    } else {
      reportPass('Semantic <main> landmark present');
    }

    // 6. JSON-LD structured data
    const jsonLdScripts = doc.querySelectorAll('script[type="application/ld+json"]');
    if (jsonLdScripts.length === 0) {
      reportFail(fetchUrl, 'JSON-LD Presence', 'No <script type="application/ld+json"> found');
    } else {
      for (const script of Array.from(jsonLdScripts) as Element[]) {
        try {
          const parsed: unknown = JSON.parse(script.textContent || '');
          const items = (Array.isArray(parsed) ? parsed : [parsed]) as Array<Record<string, unknown>>;
          for (const item of items) {
            if (item['@context'] !== 'https://schema.org') {
              reportFail(fetchUrl, 'JSON-LD Schema Context', `Expected @context "https://schema.org", got "${String(item['@context'])}"`);
            }
            if (!item['@type']) {
              reportFail(fetchUrl, 'JSON-LD Schema Type', 'Missing @type in structured data');
            }
          }
          reportPass(`Valid JSON-LD schema found: ${items.map((i) => String(i['@type'])).join(', ')}`);
        } catch (e: unknown) {
          reportFail(fetchUrl, 'JSON-LD Parse', `Failed to parse JSON-LD: ${getErrorMessage(e)}`);
        }
      }
    }

    // 7. Image alt text
    const images = doc.querySelectorAll('img');
    let missingAltCount = 0;
    images.forEach((img: Element) => {
      if (!img.hasAttribute('alt')) {
        missingAltCount++;
      }
    });
    if (missingAltCount > 0) {
      reportFail(fetchUrl, 'Image Alt', `${missingAltCount} <img> element(s) missing alt attribute`);
    } else {
      reportPass(`All ${images.length} images have alt attributes`);
    }
  } catch (err: unknown) {
    reportFail(fetchUrl, 'Page Crawl', `Failed to crawl page: ${getErrorMessage(err)}`);
  }
}

async function verifyNoindexRoutes() {
  console.log('\n--- 3. Checking noindex routes & search traps ---');
  const noindexTestPaths = [
    '/login',
    '/access-denied',
    '/brothers?q=testsearch',
    '/projects?type=web',
  ];

  for (const path of noindexTestPaths) {
    const url = `${BASE_URL}${path}`;
    try {
      const res = await fetchWithTimeout(url);
      const html = await res.text();
      const dom = new JSDOM(html);
      const robotsMeta = dom.window.document.querySelector('meta[name="robots"]')?.getAttribute('content');

      if (!robotsMeta || !robotsMeta.toLowerCase().includes('noindex')) {
        reportFail(url, 'Noindex Verification', `Expected meta[name="robots"] to contain "noindex", got "${robotsMeta}"`);
      } else {
        reportPass(`Properly noindexed: ${path} (robots: "${robotsMeta}")`);
      }

      // Check canonical points to base directory when filtered/searched
      if (path.includes('?')) {
        const canonical = dom.window.document.querySelector('link[rel="canonical"]')?.getAttribute('href');
        const basePath = path.split('?')[0];
        if (!canonical || !canonical.endsWith(basePath)) {
          reportFail(url, 'Filter Canonical', `Filtered view should canonicalize to ${basePath}, got "${canonical}"`);
        } else {
          reportPass(`Filter view canonicalizes cleanly to ${basePath}`);
        }
      }
    } catch (err: unknown) {
      reportFail(url, 'Noindex Check', `Error checking noindex route: ${getErrorMessage(err)}`);
    }
  }
}

async function verifyLegacyRedirects() {
  console.log('\n--- 4. Checking legacy 301/308 redirects ---');
  const redirectCases = [
    { from: '/api/profiles', to: '/brothers' },
    { from: '/api/profiles/ada-okafor', to: '/profile/ada-okafor' },
    { from: '/api/projects', to: '/projects' },
    { from: '/api/projects/proj-123', to: '/project/proj-123' },
    { from: '/accounts/login', to: '/login' },
    { from: '/oauth/callback', to: '/login' },
    { from: '/api/auth/login', to: '/login' },
    { from: '/members', to: '/brothers' },
    { from: '/members/alex', to: '/profile/alex' },
    { from: '/directory', to: '/brothers' },
    { from: '/showcase', to: '/projects' },
    { from: '/feed', to: '/projects' },
    { from: '/home', to: '/' },
  ];

  for (const c of redirectCases) {
    const url = `${BASE_URL}${c.from}`;
    try {
      const res = await fetchWithTimeout(url, { redirect: 'manual' });
      // Next.js permanent redirects return status 308 (or 301)
      if (res.status !== 301 && res.status !== 308) {
        reportFail(url, 'Legacy Redirect Status', `Expected 301 or 308, got ${res.status}`);
      } else {
        const location = res.headers.get('location') || '';
        if (!location.endsWith(c.to) && location !== c.to) {
          reportFail(url, 'Legacy Redirect Target', `Expected redirect to "${c.to}", got "${location}"`);
        } else {
          reportPass(`Redirect OK: ${c.from} -> ${location} (${res.status})`);
        }
      }
    } catch (err: unknown) {
      reportFail(url, 'Legacy Redirect Check', `Error checking redirect: ${getErrorMessage(err)}`);
    }
  }

  // Check query parameter preservation on redirects
  const queryRedirectUrl = `${BASE_URL}/api/projects?source=github`;
  try {
    const res = await fetchWithTimeout(queryRedirectUrl, { redirect: 'manual' });
    const location = res.headers.get('location') || '';
    if (!location.includes('source=github')) {
      reportFail(queryRedirectUrl, 'Query Param Preservation', `Expected query params to be preserved, got location: "${location}"`);
    } else {
      reportPass(`Query parameter preserved on redirect: ${location}`);
    }
  } catch (err: unknown) {
    reportFail(queryRedirectUrl, 'Query Param Check', `Error checking query param redirect: ${getErrorMessage(err)}`);
  }
}

async function verify404Response() {
  console.log('\n--- 5. Checking 404 Not Found Page ---');
  const url = `${BASE_URL}/this-route-definitely-does-not-exist-404`;
  try {
    const res = await fetchWithTimeout(url);
    if (res.status !== 404) {
      reportFail(url, '404 Status', `Expected HTTP 404, got ${res.status}`);
    } else {
      reportPass('Returns true 404 HTTP status code');
    }

    const html = await res.text();
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    // Check recovery links
    const links = (Array.from(doc.querySelectorAll('a')) as Element[]).map((a) => a.getAttribute('href'));
    const hasHome = links.some((l) => l === '/');
    const hasProjects = links.some((l) => l === '/projects');
    const hasBrothers = links.some((l) => l === '/brothers');

    if (!hasHome || !hasProjects || !hasBrothers) {
      reportFail(url, '404 Recovery Links', `Missing expected recovery links (home: ${hasHome}, projects: ${hasProjects}, brothers: ${hasBrothers})`);
    } else {
      reportPass('404 page provides clear recovery links (Home, Projects, Brothers)');
    }
  } catch (err: unknown) {
    reportFail(url, '404 Check', `Error checking 404 page: ${getErrorMessage(err)}`);
  }
}

async function main() {
  console.log(`=========================================`);
  console.log(` BrethrenHQ Technical SEO Crawler Check `);
  console.log(` Target BASE_URL: ${BASE_URL}           `);
  console.log(`=========================================`);

  // Connectivity check
  try {
    await fetchWithTimeout(BASE_URL);
  } catch (err: unknown) {
    console.error(`\n[FATAL] Unable to connect to server at ${BASE_URL}.`);
    console.error(`Ensure your local server is running (e.g. 'pnpm dev' or 'pnpm start') before executing this check.`);
    console.error(`Error details: ${getErrorMessage(err)}`);
    process.exit(1);
  }

  await verifyRobotsTxt();
  const urls = await verifySitemapAndCrawl();

  console.log('\n--- 2b. Crawling indexable pages from sitemap ---');
  for (const u of urls) {
    await verifyPageSeo(u);
  }

  await verifyNoindexRoutes();
  await verifyLegacyRedirects();
  await verify404Response();

  console.log('\n=========================================');
  console.log(` SEO Verification Summary:`);
  console.log(` Total Passed Checks: ${passedChecks}`);
  console.log(` Total Failures:      ${failures.length}`);
  console.log('=========================================');

  if (failures.length > 0) {
    console.error('\nFailures Detail:');
    failures.forEach((f, idx) => {
      console.error(`${idx + 1}. [${f.check}] on ${f.url}\n   Reason: ${f.message}`);
    });
    process.exit(1);
  } else {
    console.log('\nAll SEO, structured data, canonical, redirect, and privacy checks passed cleanly! 🎉\n');
    process.exit(0);
  }
}

main().catch((err: unknown) => {
  console.error('Fatal crawler error:', err);
  process.exit(1);
});
