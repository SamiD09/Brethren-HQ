# Architectural & Design Decisions (DECISIONS.md)

This log records all key architectural choices, deliberate omissions, schema trade-offs, and design system decisions made during the rebuild of BrethrenHQ.

---

## 1. Stack & Architecture Decisions

### 1.1 Next.js 16 App Router over Django + React SPA
- **Decision:** Rebuild the entire system as a unified Next.js 16 TypeScript application deployed on Vercel, completely replacing Django REST Framework and Vite SPA.
- **Rationale:** Eliminates the two-origin CORS complexity, removes JWT storage in browser `localStorage`, enables fast server-side rendering for public directories (`/brothers`, `/projects`), and unlocks dynamic Open Graph image generation for rich link previews on social channels.
- **Reference:** Section 2 & 3 of user specification.

### 1.2 Better Auth for Session & Access Management
- **Decision:** Use Better Auth with PostgreSQL database storage, using `HttpOnly`, `Secure`, `SameSite=Lax` cookies for all sessions.
- **Rationale:** Eliminates client-side JWT token handling, protects against XSS token exfiltration, and provides native multi-device session revocation ("Log out of all devices") and real account deletion.
- **Invite-only enforcement:** The `authorized_email` whitelist check is executed directly in the Better Auth authentication hook and user creation hook. Any unauthorized email is immediately blocked and redirected to `/access-denied`.

### 1.3 Removal of Open Iframe Proxy on the Main Origin
- **Decision:** Do NOT port the old `iframe_proxy` endpoint that fetched arbitrary external HTML, stripped `X-Frame-Options` and CSP headers, and piped it through the main domain.
- **Rationale:** An open HTML proxy on the primary domain (`brethrenhq.xyz`) presents severe security risks (Cookie/session theft, Same-Origin Policy bypass, phishing hosting).
- **Replacement:** The project detail view tests embeddability server-side via `checkUrl` (checking `X-Frame-Options` and `CSP: frame-ancestors`). If allowed, an `iframe` with `sandbox="allow-scripts allow-same-origin"` is used. If blocked, the app renders a verified high-resolution screenshot generated via Microlink and cached securely in Cloudinary.

### 1.4 Dedicated AES-256-GCM Encryption for Figma Tokens
- **Decision:** Store Figma OAuth tokens encrypted with AES-256-GCM using a dedicated `ENCRYPTION_KEY` environment variable (distinct from Better Auth's secret). Include a `key_version` column to facilitate zero-downtime key rotation.
- **Rationale:** Replaces Django's Fernet encryption with modern authenticated encryption (AEAD) providing both confidentiality and integrity verification.

---

## 2. Data Model Decisions

### 2.1 Retention of `figma_file` Table
- **Decision:** Retain the `figma_file` table with a unique constraint on `(owner_id, file_key)`, rather than collapsing all Figma files into the `project` table.
- **Rationale:** A member may import multiple files or exploratory boards from Figma to track in their workspace without necessarily featuring each one as a public showcase project. Projects of `source='figma'` can link to or be created from a `figma_file`, but keeping the table preserves fine-grained Figma metadata (`pages_count`, `components_count`, `team_name`, `last_modified`).

### 2.2 Text Arrays for Skills and Technologies
- **Decision:** Convert comma-separated string columns (`Profile.skills`, `Project.technologies`) to native PostgreSQL `text[]` arrays.
- **Rationale:** Eliminates fragile string parsing/trimming, enables precise PostgreSQL array containment queries (`@>`), and supports clean indexing for directory filtering.

### 2.3 Account Deletion & Cascading
- **Decision:** Implement real member self-deletion (`DELETE /api/account` or Server Action `deleteAccountAction`) that cascades and deletes the user's `profile`, `projects`, `figma_connection`, and `figma_files`, and triggers background Cloudinary asset purge for their uploaded avatars and thumbnails.

---

## 3. Brand, Design & Logo Decisions

### 3.1 Design System Palette
- **Paper & Ink foundation:** Light theme (`#F5F1E8` paper, `#FBF9F3` surface, `#1C1A16` ink, `#DDD6C6` line). Dark theme (`#141310` paper, `#1C1A16` surface, `#EDE8DC` ink, `#2E2B25` line).
- **Accents:** Warm terracotta Ember (`#B8431F` light, `#E0663C` dark) and natural workshop Moss (`#2F4A3A` light, `#7FA68C` dark).
- **Total elimination of AI tropes:** Zero purple, violet, indigo, blue-to-purple gradients, glassmorphism, or neon glows.

### 3.2 Typography Stack
- **Headings:** `Newsreader` (optical size serif, 400-700 weights) for an editorial, printed matter feel.
- **Body & UI:** `Instrument Sans` (humanist, balanced, legible).
- **Code & Metadata:** `JetBrains Mono` for tech tags, timestamps, commit hashes, and numbers.

### 3.3 Logo Options & Default Choice
- We designed three logo options in `design/logo-options/`:
  1. **Option 1 (Default):** Typographic wordmark: lowercase "brethren" in display serif (`Newsreader`), paired with a small mono "hq" and an ember punctuation dot. Simple, timeless, legible down to 14px, and prints crisply in monochrome.
  2. **Option 2:** Geometric monogram "b" constructed from craftsman grid lines. Used as favicon and avatar badge.
  3. **Option 3:** Architectural workshop bracket monogram combining "B" and "HQ" in a stencil frame.
- **Default:** Option 1 is implemented across the navigation header, footer, and default OG image. Option 2 is implemented for the favicon, Apple touch icon, and small avatars.

---

## 4. Copy & Voice Decisions

### 4.1 Workshop Tone & Language
- Voice is warm, plain-spoken, and confident.
- Prohibited all marketing hype and AI cliches ("empower", "unlock", "seamless", "cutting-edge", "game-changer", "where brothers unite", "elevate").
- Landing page copy is reduced from 700 lines of marketing fluff to an honest, concise layout: what the brotherhood is, who is here, and what we've built.

### 4.2 Legal Pages Review Notice
- Privacy Policy (`/privacy`) and Terms of Service (`/terms`) have been completely rewritten in human English while preserving every legal obligation and technical disclosure (OAuth providers, Cloudinary, Microlink, rights of access/deletion, liability limitations).
- **Notice for Launch:** A qualified legal professional should review the rewritten copy prior to public launch, specifically to guarantee compliance with Google and Figma OAuth verification audits.

---

## 5. Deliberate Removals & Prunings

| Feature / File Removed | Reason for Removal |
| :--- | :--- |
| **Apple Connector Card** | It was a non-functional UI stub with no backend endpoint or OAuth configuration. |
| **`notifications_enabled` column & toggle** | The app sends zero emails or push notifications; the setting was deceptive and served no purpose. |
| **Fake stats counters & testimonials** | Marketing theater that undermined the authenticity of a private craftsmen's collective. Replaced with real live counts. |
| **Pillars & Marketing sections on Home** | Generic copy ("Loyalty", "Growth") replaced with real project showcases and clear membership criteria. |
| **Nested `emberskysys` directory** | Orphaned legacy codebase inside `frontend/src/components/profile/` causing repository bloat. |
| **Instructional filler copy on forms** | Unnecessary text stating the obvious; replaced with clean, semantic input labels and helper texts. |
| **Decorative emojis and icons** | Removed sparkle, rocket, flame, and zap icons. Icons are now strictly functional (external link, copy, edit, delete). |

---

## 6. Phase 4 Decisions: Public Pages, Queries & Dynamic Open Graph Cards

### 6.1 Database Query Privacy Hardening
- **Decision:** Every read helper in `src/server/db/queries.ts` (`getRecentProjects`, `getPublicProjects`, `getProjectById`, `getBrothers`, `getProfileBySlug`) automatically enforces privacy transformations using `toPublicProject` and `toPublicProfile`.
- **Rationale:** Prevents data leakage at the query orchestration layer before data touches pages or client components. Private draft projects and non-public contact fields (e.g. WhatsApp, unshared socials) never reach client props.

### 6.2 Dynamic Open Graph Card Generation via `next/og`
- **Decision:** Generated 1200x630 dynamic SVG/PNG Open Graph images on demand via `ImageResponse` routes (`/api/og/default`, `/api/og/profile/[username]`, `/api/og/project/[id]`).
- **Design:** Rendered with the authentic Brethren paper background (`#F5F1E8`), hairline framing border (`#DDD6C6`), serif display typography, and ember badges. Never purple or gradient-based.

### 6.3 Safe Dynamic Embedding and Fallback Architecture
- **Decision:** Project detail views check the project type. If Figma, the viewer receives a sandboxed interactive Figma embed. For web projects, a high-resolution verified screenshot is displayed with a direct link button, avoiding insecure origin iframe tunneling and broken `X-Frame-Options` errors.

---

## 7. Phase 5 Decisions: Owner Flows, Mutations & Direct Cloudinary Signing

### 7.1 Direct Client-to-Cloudinary Upload via Server Signature
- **Decision:** Uploads for avatars (`/api/upload/avatar-sign`) and thumbnails (`/api/upload/thumbnail-sign`) are signed server-side using SHA-1 parameter ordering with `CLOUDINARY_API_SECRET`, allowing the client browser to stream files directly to Cloudinary's CDN.
- **Rationale:** Avoids passing heavy multipart file buffers through Vercel serverless function memory, preventing function timeouts and bandwidth charges.

### 7.2 Real Cascading Account Deletion
- **Decision:** Implemented `deleteAccountAction` executing a single ACID database transaction that purges `figmaFile`, `figmaConnection`, `project`, `profile`, `session`, and `user` records for the authenticated user, paired with an immutable audit log entry.
- **Rationale:** Guarantees GDPR/privacy compliance and ensures no orphaned drafts or OAuth credentials remain.

---

## 8. Phase 6 Decisions: Integrations (GitHub, Figma, SSRF-Hardened Metadata Scraper)

### 8.1 Seamless GitHub OAuth Integration
- **Decision:** Re-use the existing `account` table populated by Better Auth rather than creating a duplicate GitHub tokens table. If a user connects GitHub, their access token enables automated repository imports directly into the project catalogue without manual form entry.

### 8.2 AES-256-GCM Encrypted Figma OAuth Credentials
- **Decision:** Figma OAuth exchange (`/api/integrations/figma/callback`) encrypts `access_token` and `refresh_token` using `encryptToken(token)` before persisting to `figma_connection`. Decryption occurs only in memory when fetching file schemas or rendering frame thumbnails.

### 8.3 SSRF-Safe Metadata Scraping & Header Evaluation
- **Decision:** The `/api/integrations/scrape-og` route pipes all requests through `safeFetch` to enforce DNS IP pinning and block private RFC-1918 CIDR blocks. Evaluates `X-Frame-Options` and `CSP: frame-ancestors` to safely determine embeddability, falling back to cached Microlink screenshots for blocked sites.

---

## 9. Phase 7 Decisions: Administration Console, Whitelist Governance & Audit Ledger

### 9.1 Multi-Format Bulk Authorization
- **Decision:** The bulk invite action parses newlines, commas, and semicolons, trimming and lowercasing each address, deduplicating within the batch and against existing database rows, and recording a single immutable audit log with batch counts.
- **Rationale:** Dramatically accelerates onboarding cohorts of trusted developers without repetitive manual entry.

### 10. Phase 10 Decisions: Vercel Rebuild Setup, Monorepo Configuration & Production Deployment

### 10.1 Root Directory and Monorepo Preset Reconfiguration
- **Issue Identified:** The existing Vercel project (`brethren-hq`) was configured with `rootDirectory: "."` and `framework: "vite"`, relying on an obsolete root `vercel.json` pointing to `@vercel/python` (`backend/core/wsgi.py`) and `@vercel/static-build` (`frontend/dist`).
- **Fix:** 
  1. Updated project settings via Vercel REST API (`PATCH /v9/projects/brethren-hq`) to set `rootDirectory: "brethrenhq-next"` and `framework: "nextjs"`.
  2. Preserved the legacy deployment configuration by renaming root `vercel.json` to `vercel.legacy.json`.
  3. Added `brethrenhq-next/vercel.json` with `{"framework": "nextjs"}`.
  4. Added `.vercelignore` at repository root to ignore `backend/`, `frontend/`, `.venv/`, and `.next/`, reducing deployment payload size from 665 files to 182 essential files.

### 10.2 Environment Variable Alignment on Vercel
- **Issue Identified:** Missing critical runtime variables required for Better Auth sessions and AES-256-GCM encryption on Vercel (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ENCRYPTION_KEY`, `NEXT_PUBLIC_APP_URL`).
- **Fix:** Provisioned cryptographically secure 64-character hex secrets for `BETTER_AUTH_SECRET` and `ENCRYPTION_KEY`, configured `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to `https://brethrenhq.xyz`, and added multi-environment target scoping (`production`, `preview`, `development`).
- **Resilience:** Enhanced `src/lib/env.ts` with automatic fallbacks for `brethrenhq_DATABASE_URL` and `POSTGRES_URL` (provided by the Neon Vercel integration) and dynamic `VERCEL_URL` detection for Better Auth `trustedOrigins`.

### 10.3 Neon PostgreSQL Drizzle Schema Push & Migration
- **Issue Identified:** The live Neon database (`ep-raspy-wildflower-apfwiwux-pooler`) contained only legacy Django tables; the new Next.js schema tables (`user`, `session`, `account`, `verification`, `profile`, `project`, `figma_connection`, `authorized_email`, `audit_log`) were not yet created.
- **Fix:** Executed all 32 Drizzle SQL migration statements against the live Neon database without dropping any legacy Django tables. Seeded initial authorized members (including workspace founder `akwevagbesamuel@gmail.com`) and projects.

### 10.4 Client Directive in Avatar Component
- **Issue Identified:** Prerendering `/` during Vercel build failed with `TypeError: c.useState is not a function or its return value is not iterable` in `src/components/ui/avatar.tsx`.
- **Fix:** Added `'use client';` directive to `avatar.tsx` so stateful image error fallback hooks execute properly inside server-rendered parent page trees.

### 10.5 Successful Production Deployment
- **Result:** Successfully deployed to Vercel production (`dpl_9B6NmJuoWN7CBkJp87oiiKe9PMCo`), aliased to canonical domain `https://brethrenhq.xyz`. All routes (`/`, `/brothers`, `/projects`, `/login`, `/privacy`, `/terms`, `/api/og/default`) verified live with HTTP 200 responses, proper security headers (`X-Frame-Options: DENY`, `Strict-Transport-Security`), and real workshop data.

---

## 11. Security Upgrade & OAuth Sign-In Diagnostic Decisions

### 11.1 Next.js 16.4.2 & React 19.3.1 Pinned Security Upgrade
- **Decision:** Pinned `next` to `16.4.2` and `react`/`react-dom` to `19.3.1` with `sharp` pinned to `0.35.5`.
- **Rationale:** Addresses the October 14, 2026 security advisory. Replaced interactive build failure prompts (`SecurityFatalError`) with single-pass, clean production builds in both interactive and CI environments.

### 11.2 Explicit Loopback and Port Expansion in `trustedOrigins`
- **Decision:** Add `http://127.0.0.1:3000`, `http://127.0.0.1:3001`, and `http://localhost:3001` to Better Auth's `trustedOrigins`.
- **Rationale:** Prevents spurious CSRF / origin mismatches when developers test locally using `127.0.0.1` or secondary dev server ports.

### 11.3 Automated Account Linking for Migrated Members
- **Decision:** Configure `account: { accountLinking: { enabled: true, trustedProviders: ['github', 'google'] } }`.
- **Rationale:** Ensures that existing collective members migrated from the legacy Django database who authenticate with the same verified email address automatically link their OAuth identity to their existing profile and projects rather than throwing account collision errors.

### 11.4 Dual-Hook Whitelist Enforcement (Registration + Session Creation)
- **Decision:** Check whitelist in both `user.create.before` (new registrations) and `session.create.before` (subsequent logins).
- **Rationale:** Prevents a previously whitelisted user whose status was subsequently changed to `'revoked'` from maintaining or re-establishing active sessions.

### 11.5 Plain-Voice Auth Error Mapping & Zero-Secret Admin CLI
- **Decision:** Map all Better Auth error codes to plain, human explanations in `src/lib/copy.ts` and surface them on `/login` and `/access-denied`. Provide `pnpm auth:add-admin` CLI command accepting `ADMIN_EMAIL` to avoid hardcoding personal administrator data in seed files.

---

## 12. Phase 12 Decisions: Legal, Privacy & Compliance Architecture

### 12.1 Cookie Consent Banner Omission Based on Full Technical Necessity
- **Decision:** Omit invasive cookie consent banners in favor of a permanent `/cookies` disclosure page and footer link.
- **Rationale:** The production cookie audit confirmed BrethrenHQ sets zero advertising cookies, zero third-party tracking pixels, and zero cross-site analytics. The session cookie (`better-auth.session_token`, 7-day duration) and OAuth state cookie (`better-auth.state`, 10-minute transient) fall squarely under the strictly necessary exemption of Article 5(3) of the EU ePrivacy Directive. The `theme` key in `localStorage` is an explicit, user-initiated functional preference.

### 12.2 Click-to-Load Previews for Third-Party Embeds
- **Decision:** Replace auto-loading iframes (such as Figma and live demo sites) with a `ClickToLoadEmbed` client component.
- **Rationale:** Auto-loading iframes dispatch third-party HTTP requests and allow external domains (`figma.com`) to set cookies or run telemetry scripts prior to user interaction. Click-to-load presents a clear notice ("This loads a page from another site, which may set its own cookies"), a "Load preview" button, and an "Open in new tab" link. No network connection is initiated until the user clicks.

### 12.3 Versioned Terms Acceptance & Re-acceptance Gating
- **Decision:** Store `termsVersion` (text) and `termsAcceptedAt` (timestamp with timezone) on the `user` table. Render a non-dismissible `<TermsReacceptGate />` modal whenever an authenticated member's accepted terms version does not match `CURRENT_TERMS_VERSION` ('2.0').
- **Rationale:** Ensures legally verifiable consent records for active members when terms or privacy disclosures are substantially revised, fulfilling GDPR and consumer protection compliance standards without breaking the user experience.

### 12.4 GDPR Article 20 Machine-Readable Data Portability (Download My Data)
- **Decision:** Implement `exportUserDataAction` returning a structured, machine-readable JSON document containing the member's account, profile, projects, figma file metadata, and initiated audit events.
- **Security Safeguard:** Authentication tokens (`accessToken`, `refreshToken`, `accessTokenEnc`, `refreshTokenEnc`) and password hashes are strictly omitted from the export payload. The action is rate-limited to 5 requests per hour and logged in the immutable audit ledger.

### 12.5 Permanent Account Deletion with Forensic Anonymization
- **Decision:** Implement `deleteAccountAction` executing a cascading transaction across `profile`, `project`, `figma_connection`, `figma_file`, `session`, `account`, and `user`. Anonymize historical records in `audit_log` by setting `actorId = null` rather than deleting audit rows.
- **Rationale:** Complies with GDPR Article 17 (Right to Erasure) while satisfying legitimate interests under GDPR Article 6(1)(f) to retain tamper-evident, non-identifiable security audit records to defend against fraud and abuse.

---

## 13. Phase 13 Decisions: Technical SEO, Privacy-First Indexing & Crawl Policies

### 13.1 Privacy-First Search Engine Indexing Policy
- **Decision:** Static collective pages (`/`, `/brothers`, `/projects`, `/privacy`, `/terms`, `/rules`, `/copyright`, `/cookies`, `/accessibility`, `/security`) are indexable by default. Individual member profiles and projects are **NEVER** indexable by default; they are indexable **ONLY** if the resource is public (`is_public = true`) **AND** the member has explicitly opted into search engine indexing via `search_indexable = true`.
- **Rationale:** BrethrenHQ is an invite-only private collective. While members can showcase work within the collective directory, public discoverability on external search engines (Google, Bing) must remain an intentional, opt-in choice.
- **Enforcement:** Non-indexable profiles and projects emit `robots: { index: false, follow: false }`, are strictly excluded from `sitemap.xml`, and are excluded from public JSON-LD search listings.

### 13.2 Protection Against AI Training Crawlers
- **Decision:** Explicitly disallow autonomous AI scrapers and training crawlers (`GPTBot`, `ChatGPT-User`, `ClaudeBot`, `anthropic-ai`, `PerplexityBot`, `Bytespider`, `CCBot`, `Google-Extended`, `Diffbot`) across all routes (`disallow: /`) in `robots.txt`.
- **Rationale:** Member creative work, private repositories, and design prototypes belong exclusively to their respective craftsmen and the collective. They are not open training data. Search engine bots (Googlebot, Bingbot) are permitted on public collective pages for human discovery, but commercial AI ingestion is restricted without affirmative consent.

### 13.3 Filter and Search Traps Prevention
- **Decision:** Directory query parameters and filters (e.g. `/brothers?q=term` or `/projects?type=web&q=api`) canonicalize strictly to their base URLs (`/brothers` and `/projects`) and emit `robots: { index: false, follow: true }`.
- **Rationale:** Prevents search engines from wasting crawl budget on millions of parameter permutations, eliminates duplicate content flags in Google Search Console, and allows crawlers to follow pagination links without indexing filtered facets.

### 13.4 Social Share & Open Graph Fallback Protection
- **Decision:** If a profile or project is non-public or has not opted into search indexing, `/api/og/profile/[username]` and `/api/og/project/[id]` return the default, unrevealing collective brand card instead of rendering private details.
- **Rationale:** Guarantees that when links to private or non-opted-in pages are shared in chat apps (Slack, Discord, WhatsApp, Twitter), external metadata fetchers receive a clean 200 OK preview without exposing member names, bios, project titles, or screenshots.

### 13.5 Legacy Route Equity Preservation via 301/308 Permanent Redirects
- **Decision:** Configure permanent redirects in `next.config.ts` mapping legacy Django DRF (`/api/profiles`, `/api/projects`, `/accounts/*`) and legacy React router URLs (`/members`, `/directory`, `/showcase`, `/feed`, `/home`) to their modern App Router destinations, while preserving query strings.
- **Rationale:** Retains search engine link equity and inbound external backlinks accumulated by the collective prior to the Next.js migration.







