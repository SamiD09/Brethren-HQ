# BrethrenHQ Search Console & Cutover Runbook (SEO_MANUAL.md)

This manual provides non-technical, step-by-step guidance for verifying domain ownership in search consoles, executing a clean cutover from the old Django/React app, monitoring crawl health, and maintaining technical SEO standards for future pages.

---

## 1. Google Search Console Verification & Setup

Google Search Console (GSC) is required to monitor search visibility, indexing status, and crawl errors.

### 1.1 Add Domain-Level Property (Recommended)
Always configure a **Domain** property rather than a URL-prefix property. A Domain property covers `https://brethrenhq.xyz`, `http://`, `https://www`, and all subdomains automatically.

1. Open [Google Search Console](https://search.google.com/search-console).
2. Click the property selector (top left dropdown) and select **Add property**.
3. In the modal, select the **Domain** option on the left.
4. Enter: `brethrenhq.xyz` (do NOT include `https://` or `www`).
5. Click **Continue**. GSC will generate a unique TXT verification record, for example:
   ```
   google-site-verification=abc123xyz456...
   ```
6. Copy this token.

### 1.2 Add the DNS TXT Record
Log in to your DNS provider (Cloudflare, Namecheap, Vercel DNS, or AWS Route53):
1. Navigate to DNS Settings for `brethrenhq.xyz`.
2. Add a new record:
   - **Type:** `TXT`
   - **Name / Host:** `@` (or leave blank depending on your registrar)
   - **Value / Content:** Paste the `google-site-verification=...` string from Google.
   - **TTL:** `Auto` or `300` seconds (5 minutes).
3. Save the record.
4. Return to Google Search Console and click **Verify**. (If verification fails immediately, wait 3–5 minutes for DNS records to propagate and retry).

### 1.3 Submit the Sitemap
Once verified:
1. In the left navigation menu, click **Sitemaps** (under "Indexing").
2. Under "Add a new sitemap", enter:
   ```
   sitemap.xml
   ```
3. Click **Submit**.
4. Confirm status changes to **Success**. GSC will read all indexable static pages, opted-in profiles, and opted-in projects.

### 1.4 URL Inspection & Live Test
1. Click the search bar at the very top of GSC ("Inspect any URL in 'brethrenhq.xyz'").
2. Enter `https://brethrenhq.xyz` and press Enter.
3. Click **Test Live URL**.
4. Verify:
   - **HTTP Response:** `200`
   - **Page is indexable:** Yes
   - **User-declared canonical:** `https://brethrenhq.xyz`
   - **Structured Data:** Confirmed valid (`WebSite` and `Organization` detected with 0 errors).
5. Click **Request Indexing**.

---

## 2. Bing Webmaster Tools Verification

Bing powers Yahoo, DuckDuckGo, and other privacy search engines.

### 2.1 Import via Google Search Console (Fastest Method)
1. Go to [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Sign in with your administrative Microsoft or Google account.
3. Under "Add a site", choose **Import from Google Search Console**.
4. Authorize Google account access; Bing will instantly verify ownership without extra DNS steps.

### 2.2 Alternative: DNS Verification
If importing is unavailable:
1. Choose "Add your site manually" and type `https://brethrenhq.xyz`.
2. Select **DNS TXT record**.
3. Copy the string (e.g., `bing-site-verification=...`).
4. Add it to your DNS settings as a `TXT` record on `@`.
5. Click **Verify**.

### 2.3 Submit Sitemap to Bing
1. Navigate to **Sitemaps** in the left sidebar.
2. Click **Submit sitemap**.
3. Enter: `https://brethrenhq.xyz/sitemap.xml` and click **Submit**.

---

## 3. Launch & Cutover Day Checklist

Follow these steps on launch day when pointing traffic to the new `brethrenhq-next` build:

### Pre-Cutover Verification
- [ ] **Run automated SEO check locally:**
  ```bash
  pnpm seo:check
  ```
  Ensure 0 failures across titles, descriptions, canonicals, <h1>, alt text, redirects, and robots.
- [ ] **Verify Production Environment Variables:**
  - `NEXT_PUBLIC_APP_URL=https://brethrenhq.xyz`
  - `BETTER_AUTH_URL=https://brethrenhq.xyz`

### Immediate Post-Cutover (0–2 Hours)
- [ ] **SSL & HTTPS Enforcement:** Visit `http://brethrenhq.xyz` and confirm automatic 308/301 upgrade to `https://brethrenhq.xyz`.
- [ ] **Robots.txt Availability:** Open `https://brethrenhq.xyz/robots.txt` in a browser. Confirm it loads, disallows AI scrapers, and references `https://brethrenhq.xyz/sitemap.xml`.
- [ ] **Sitemap Reachability:** Open `https://brethrenhq.xyz/sitemap.xml`. Confirm valid XML and accurate URLs.
- [ ] **Test Key 301/308 Redirects:**
  - `https://brethrenhq.xyz/api/profiles` -> redirects to `/brothers`
  - `https://brethrenhq.xyz/api/projects` -> redirects to `/projects`
  - `https://brethrenhq.xyz/members` -> redirects to `/brothers`
  - `https://brethrenhq.xyz/accounts/login` -> redirects to `/login`
- [ ] **Search Console Sitemap Resubmission:** Trigger an updated sitemap crawl in both Google and Bing.

### First 72 Hours Monitoring
- [ ] **Google Search Console "Pages" Report:**
  - Check for any unexpected `404 (Not Found)` or `5xx (Server Error)` spikes.
  - Check "Duplicate without user-selected canonical" (should remain 0 due to strict canonical tags).
- [ ] **Search Traps:** Check that filtered queries (`?type=...`, `?q=...`) appear under "Excluded by 'noindex' tag" rather than indexed duplicates.
- [ ] **Social Share Previews:**
  - Test sharing `https://brethrenhq.xyz` in Slack, Discord, and Twitter to verify dynamic OG image rendering.
  - Test sharing a private profile or project link: verify it renders the generic collective brand card and does NOT leak private names or screenshots.

---

## 4. Checklist for Future Pages & Content

Whenever introducing new pages, features, or member portfolio fields, follow this audit checklist:

1. **Title Tag:**
   - [ ] Max 60 characters.
   - [ ] Pattern: `<Entity Name/Page> | BrethrenHQ`
   - [ ] Human, understated language (no hype, no emojis).
2. **Meta Description:**
   - [ ] Max 155 characters.
   - [ ] Honest summary derived from real page content.
3. **Canonical Link:**
   - [ ] Absolute URL using `getCanonicalUrl(pathname)`.
   - [ ] Strips tracking or transient query parameters.
4. **Semantics & Accessibility:**
   - [ ] Exactly one `<h1>` heading per page.
   - [ ] Primary content wrapped in `<main>` landmark.
   - [ ] All `<img>` tags have descriptive `alt` text.
5. **Structured Data:**
   - [ ] Add relevant Schema.org JSON-LD via `<JsonLd data={...} />`.
   - [ ] Escape special characters using `safeJsonLd()`.
6. **Privacy & Indexing Gate:**
   - [ ] If page contains user data, check if member explicitly opted in (`search_indexable = true`).
   - [ ] If private, user-specific, or search/filtered view, emit:
     ```ts
     robots: { index: false, follow: false }
     ```
