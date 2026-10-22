# BrethrenHQ Rebuild — Implementation Plan (PLAN.md)

## 1. Executive Summary & Architecture Overview

**BrethrenHQ** (`brethrenhq.xyz`) is an invite-only portfolio, directory, and collaboration platform for a vetted collective of developers and designers ("Brothers").

This plan defines the end-to-end rebuild from the legacy React (Vite) + Django/DRF architecture into a unified, high-craft TypeScript application built in `./brethrenhq-next/`.

### Target Stack
- **Framework:** Next.js 16 (App Router, React 19, TypeScript strict mode, Turbopack, Node runtime on Vercel).
- **Database & ORM:** PostgreSQL on Neon via Drizzle ORM (`@neondatabase/serverless` / pooled driver) + `drizzle-kit` migrations.
- **Authentication & Sessions:** Better Auth with GitHub, Google, and Figma OAuth. Sessions stored in Postgres and delivered via `HttpOnly`, `Secure`, `SameSite=Lax` cookies. Whitelist enforcement in auth hooks.
- **Styling & Design System:** Tailwind CSS v4 + restyled shadcn/ui. Bespoke palette (Paper `#F5F1E8`, Surface `#FBF9F3`, Ink `#1C1A16`, Muted `#6B655A`, Line `#DDD6C6`, Ember `#B8431F`, Moss `#2F4A3A` and dark theme counterparts).
- **Typography:** Display serif (`Newsreader`), humanist body sans (`Instrument Sans`), and metadata mono (`JetBrains Mono`).
- **Validation:** Zod schemas across forms, server actions, route handlers, and environment variables.
- **Media Pipeline:** Cloudinary for avatars and project thumbnails (signed server-side uploads; configured in `next/image`).
- **Web Previews & SSRF Guard:** `src/server/safe-fetch.ts` with strict DNS pinning, private range blocking (IPv4, IPv6, 6to4, mapped addresses), hop-by-hop redirect verification, response size caps. Microlink screenshots cached to Cloudinary.
- **Testing & CI:** Vitest + React Testing Library (unit & integration), Playwright (end-to-end), GitHub Actions workflow.

---

## 2. Route Map & Page Specifications

| Route Path | Type | Access Level | Description & Specification |
| :--- | :--- | :--- | :--- |
| `/` | Server Component (ISR/SSR) | Public | Honest editorial landing page: concrete mission statement, live query of recent public projects, sign-in CTA, footer. No fake stats, no decorative counters. |
| `/login` | Server / Client Component | Public | Sign-in portal with GitHub, Google, and email/password options. Clean workshop aesthetic. |
| `/access-denied` | Server Component | Public | Dedicated notice when an unvetted email attempts authentication: explains whitelist policy and instructs applicant to be vouched for by an active Brother. |
| `/brothers` | Server Component (SSR/ISR) | Public | Index-style directory (table/ledger layout) of members: display name, role, skills, location, portfolio/GitHub links. Searchable and paginated. |
| `/projects` | Server Component (SSR/ISR) | Public | Showcase directory with thumbnail-led cards, tech tags in mono, search, and type filters (`web`, `mobile`, `api`, `cli`, `design`, `docs`, `other`). |
| `/project/[id]` | Server Component (SSR) | Public | Deep project inspection: title, owner metadata, live embed check (iframe only if target permits headers), fallback screenshot, description, repo/demo links. Dynamic OG image. |
| `/profile/[username]` | Server Component (SSR) | Public / Owner | Brother portfolio. Visitors see sanitized public profile and public projects. Authenticated owner sees editing controls, project CRUD modal triggers, settings, and Danger Zone. Dynamic OG image. |
| `/profile/edit` | Route Handler / Redirect | Authenticated | Redirects signed-in member directly to their own `/profile/[username]?tab=settings`. |
| `/admin` | Server Component (SSR) | Admin Only (`role = 'admin'`) | Invite whitelist management (add single, bulk paste, revoke, audit notes), member directory inspection, project moderation (hide/delete), and system audit log. |
| `/privacy` | Server Component (Static) | Public | Plain-spoken, human privacy policy retaining all legal disclosures (data collected, OAuth, Cloudinary, Microlink, retention, rights, contact). |
| `/terms` | Server Component (Static) | Public | Human-written terms of service retaining all contractual obligations (acceptable use, user content license, warranties, indemnification). |
| `/design` | Server Component (Dev Only) | Dev Only (404 in prod) | Design system catalog: color swatches, typography scale, buttons, inputs, badge tags, avatar initials, empty states, and logo options. |
| `/not-found` | Server Component | Public | 404 page in workshop voice with links back to `/projects` and `/brothers`. |
| `/sitemap.xml` | Route Handler | Public | Dynamic XML sitemap listing public members and public projects. Private data excluded. |
| `/robots.txt` | Route Handler | Public | Disallows `/admin`, `/api/`, and private endpoints. Allows public indexing. |
| `/api/og/profile/[username]` | Route Handler | Public | Generates dynamic 1200x630 Open Graph card for brother profile in paper/ink/ember palette. |
| `/api/og/project/[id]` | Route Handler | Public | Generates dynamic 1200x630 Open Graph card for project showcase. |
| `/api/og/default` | Route Handler | Public | Default branded site preview image. |

---

## 3. Old Django Endpoints to New Architecture Mapping

| Old Django Endpoint | Old Method | New Next.js Handler / Action | Auth & Privacy Enforcement |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/login/` | POST | Better Auth `signIn.email` | Rate limited, credentials validated |
| `POST /api/auth/logout/` | POST | Better Auth `signOut` | Clears session cookie, invalidates session |
| `POST /api/auth/token/refresh/` | POST | Handled automatically by Better Auth session cookies | HttpOnly, Secure, SameSite=Lax |
| `GET /api/auth/user/` | GET | `auth.api.getSession()` | Returns session user + profile context |
| `POST /api/auth/oauth/token/` | POST | Better Auth OAuth callback pipeline | Whitelist check on hook; creates session |
| `POST /api/auth/password/set/` | POST | Server Action `setPasswordAction` | Member session check, min 8 chars, hashed |
| `GET /api/profiles/` | GET | `getProfiles(options)` in `/brothers/page.tsx` | Sanitized through `toPublicProfile()` |
| `GET /api/profiles/{slug}/` | GET | `getProfileBySlug(slug)` in `/profile/[username]/page.tsx` | Evaluated with viewer context via `toPublicProfile()` |
| `PUT /api/profiles/{slug}/` | PUT | Server Action `updateProfileAction` | `requireOwner(profile.userId)`, Zod validation |
| `GET /api/profiles/me/` | GET | `getCurrentUserProfile()` | `requireSession()`, returns full unredacted profile |
| `GET /api/projects/` | GET | `getProjects(options)` in `/projects/page.tsx` | Sanitized through `toPublicProject()` (public only) |
| `POST /api/projects/` | POST | Server Action `createProjectAction` | `requireSession()`, Zod validation, HTTPS check |
| `GET /api/projects/{id}/` | GET | `getProjectById(id)` in `/project/[id]/page.tsx` | Sanitized through `toPublicProject(project, viewer)` |
| `PUT/PATCH /api/projects/{id}/`| PATCH| Server Action `updateProjectAction` | `requireOwner(project.ownerId)`, Zod validation |
| `DELETE /api/projects/{id}/` | DELETE | Server Action `deleteProjectAction` | `requireOwner(project.ownerId)` |
| `GET /api/projects/my_projects/`| GET | Server Action / query `getMyProjects()` | `requireSession()`, returns all owner's projects |
| `GET /api/projects/by_username/`| GET | Query `getProjectsByUsername(username)` | If owner/admin -> all; else public only |
| `POST /api/upload/avatar/` | POST | Server Action `getSignedAvatarUploadUrl` | `requireSession()`, signed Cloudinary payload, rate limited |
| `POST /api/upload/thumbnail/` | POST | Server Action `getSignedThumbnailUploadUrl` | `requireSession()`, signed Cloudinary payload, rate limited |
| `GET /api/github/status/` | GET | Server Action `getGitHubConnectionStatus` | `requireSession()`, inspects linked GitHub account |
| `POST /api/github/disconnect/` | POST | Server Action `disconnectGitHubAction` | `requireSession()`, checks not last sign-in method |
| `GET /api/github/repos/` | GET | Server Action `listGitHubReposAction` | `requireSession()`, queries GitHub API with user token, rate limited |
| `GET /api/google/status/` | GET | Server Action `getGoogleConnectionStatus` | `requireSession()`, inspects linked Google account |
| `POST /api/google/disconnect/` | POST | Server Action `disconnectGoogleAction` | `requireSession()`, checks not last sign-in method |
| `POST /api/figma/connect/` | POST | Server Action `initiateFigmaOAuth` | `requireSession()`, creates state and redirect URL |
| `GET /api/figma/callback/` | GET | Route Handler `/api/integrations/figma/callback` | State validation, token exchange, AES-256-GCM encryption |
| `GET /api/figma/status/` | GET | Server Action `getFigmaConnectionStatus` | `requireSession()`, queries `figma_connection` table |
| `POST /api/figma/disconnect/` | POST | Server Action `disconnectFigmaAction` | `requireSession()`, deletes `figma_connection` row |
| `GET /api/figma/files/` | GET | Server Action `listFigmaFilesAction` | `requireSession()`, queries Figma API via decrypted token |
| `POST /api/figma/files/validate/`| POST| Server Action `validateFigmaUrlAction` | `requireSession()`, inspects file tree & frame structure |
| `POST /api/figma/files/export-image/`| POST| Server Action `exportFigmaFrameAction` | `requireSession()`, calls Figma export API, caches thumbnail |
| `POST /api/preview/og-image/` | POST | Server Action `scrapeOgImageAction` | `safe-fetch.ts` SSRF validation, parses meta tags |
| `GET /api/preview/check/` | GET | Server Action `checkUrlEmbeddabilityAction` | `safe-fetch.ts` validates, checks `X-Frame-Options` & CSP |
| `GET /api/preview/screenshot/` | GET | Server Action `getScreenshotPreviewAction` | `safe-fetch.ts` validates, Microlink API, cached in Cloudinary |
| `DELETE /api/auth/account/` (new)| DELETE | Server Action `deleteAccountAction` | `requireSession()`, cascades profile/projects, purges Cloudinary |
| `POST /api/auth/logout-all/` (new)| POST | Server Action `logoutAllDevicesAction` | `requireSession()`, revokes all active session rows |
| `/admin/*` operations | Various | Server Actions in `src/server/actions/admin.ts` | `requireAdmin()` gate, recorded in `audit_log` |

---

## 4. Data Mapping & Drizzle Schemas

### Legacy Django & Allauth to Modern Drizzle Tables
1. **User Table (`user`):**
   - Managed via Better Auth. Columns: `id`, `name`, `email` (unique, lowercased), `emailVerified`, `image`, `role` ('member' | 'admin', default 'member'), `createdAt`, `updatedAt`.
2. **Session Table (`session`):**
   - Managed via Better Auth: `id`, `userId` (FK user.id cascade), `token` (unique), `expiresAt`, `ipAddress`, `userAgent`, `createdAt`, `updatedAt`.
3. **Account Table (`account`):**
   - Managed via Better Auth: `id`, `userId`, `accountId`, `providerId` ('github' | 'google' | 'figma'), `accessToken`, `refreshToken`, `accessTokenExpiresAt`, `refreshTokenExpiresAt`, `scope`, `password`, `createdAt`, `updatedAt`.
4. **Authorized Email Table (`authorized_email`):**
   - Migrated from `api_authorizedemail`:
     - `id` (text UUID or serial PK)
     - `email` (text, unique, lowercased, indexed)
     - `notes` (text, nullable)
     - `invited_by` (text FK user.id, nullable)
     - `status` (enum: 'pending' | 'active' | 'revoked', default 'pending')
     - `created_at` (timestamp with time zone, default now)
     - `accepted_at` (timestamp with time zone, nullable)
5. **Profile Table (`profile`):**
   - Migrated from `api_profile`:
     - `id` (text UUID PK)
     - `user_id` (text FK user.id cascade, unique)
     - `slug` (text unique, indexed)
     - `display_name` (text, max 100)
     - `bio` (text, max 500)
     - `role_title` (text, max 100)
     - `skills` (text[], max 20 elements)
     - `avatar_url` (text)
     - `location` (text, max 100)
     - `location_public` (boolean, default true)
     - `github_url` (text), `github_public` (boolean, default true)
     - `portfolio_url` (text), `portfolio_public` (boolean, default true)
     - `twitter_url` (text), `twitter_public` (boolean, default true)
     - `linkedin_url` (text), `linkedin_public` (boolean, default true)
     - `whatsapp_number` (text), `whatsapp_public` (boolean, default false)
     - `contact_email` (text), `contact_email_public` (boolean, default true)
     - `is_public` (boolean, default true)
     - `show_projects` (boolean, default true)
     - `theme` (enum: 'light' | 'dark' | 'system', default 'system')
     - `created_at`, `updated_at`, `deleted_at` (timestamps)
     - *(Note: `notifications_enabled` dropped per section 7 instructions)*
6. **Project Table (`project`):**
   - Migrated from `api_project`:
     - `id` (text UUID PK)
     - `owner_id` (text FK user.id cascade, indexed)
     - `source` (enum: 'github' | 'figma' | 'manual', default 'manual')
     - `project_type` (text, max 30)
     - `title` (text, max 200)
     - `description` (text, max 1000)
     - `repo_name` (text, max 200)
     - `repo_url` (text HTTPS)
     - `repo_id` (integer)
     - `demo_url` (text HTTPS)
     - `og_image_url` (text)
     - `technologies` (text[], max 30 items)
     - `is_public` (boolean, default true, indexed)
     - `created_at` (timestamp, indexed), `updated_at`, `deleted_at`
7. **Figma Connection Table (`figma_connection`):**
   - Migrated from `api_figmatoken`:
     - `id` (text UUID PK)
     - `user_id` (text FK user.id cascade, unique)
     - `access_token_enc` (text)
     - `refresh_token_enc` (text)
     - `key_version` (integer, default 1)
     - `token_type` (text, default 'Bearer')
     - `expires_at` (timestamp with time zone)
     - `figma_user_id` (text)
     - `figma_email` (text)
     - `figma_handle` (text)
     - `figma_avatar_url` (text)
     - `created_at`, `updated_at`
8. **Figma File Table (`figma_file`):**
   - Migrated from `api_figmafile`:
     - `id` (text UUID PK)
     - `owner_id` (text FK user.id cascade)
     - `file_key` (text)
     - `file_name` (text)
     - `thumbnail_url` (text)
     - `figma_url` (text)
     - `pages_count` (integer)
     - `components_count` (integer)
     - `team_name` (text)
     - `project_name` (text)
     - `description` (text)
     - `is_public` (boolean, default true)
     - `created_at`, `updated_at`
     - Unique constraint: `(owner_id, file_key)`
9. **Audit Log Table (`audit_log`):**
   - `id` (text UUID PK)
   - `actor_id` (text FK user.id)
   - `action` (text, e.g. 'invite_created', 'invite_revoked', 'project_hidden', 'user_deleted')
   - `target_type` (text, e.g. 'authorized_email', 'project', 'user')
   - `target_id` (text)
   - `metadata` (jsonb)
   - `created_at` (timestamp with time zone, default now)

---

## 5. Security & Privacy Architecture

### 5.1 Centralized Privacy Module (`src/server/privacy.ts`)
- All database entities containing user profile or project records must pass through `toPublicProfile(profile, viewer)` and `toPublicProject(project, viewer)` before serialization to clients or OG metadata generators.
- **Rules:**
  - If `viewer` is the owner or an admin: return all fields.
  - If `viewer` is a visitor or another member:
    - If `profile.is_public == false`: return 404 or redacted profile with `is_public: false` and zero contact links/bio.
    - If specific contact flag (`github_public`, `whatsapp_public`, etc.) is `false`, the field is stripped (`null` / deleted).
    - If `project.is_public == false`: completely excluded from queries, lists, and direct detail responses.

### 5.2 SSRF Protection (`src/server/safe-fetch.ts`)
- User-supplied URLs (`demo_url`, OG scraping targets, Microlink endpoints) are validated before any outbound HTTP request.
- Hostnames are resolved to IP addresses using Node's `dns.promises.lookup()`.
- Check resolved IP against blocked CIDR blocks:
  - `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16` (Cloud metadata)
  - `172.16.0.0/12`, `192.168.0.0/16`, `192.0.0.0/24`, `198.18.0.0/15`
  - IPv6: `::1`, `fc00::/7` (unique local), `fe80::/10` (link local), `::ffff:0:0/96` (IPv4-mapped)
- **IP Pinning:** Outbound request executes directly to the validated IP address with the original hostname passed in the `Host` header, preventing DNS rebinding.
- Strict limits: HTTPS only, max 3 redirects (each hop re-validated), 10s timeout, max 2MB response size.

### 5.3 Cryptography & Token Protection
- Figma tokens are encrypted using AES-256-GCM.
- Encryption key derived from a dedicated 256-bit environment variable `ENCRYPTION_KEY`.
- Ciphertext format: `enc:v1:<iv_hex>:<auth_tag_hex>:<ciphertext_hex>`.
- Full unit test suite validates roundtrip encryption, tamper detection, and key rotation.

---

## 6. Risk Assessment & Mitigations

| Risk | Likelihood | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **SSRF via Demo/Preview URLs** | High | Critical | Implement DNS resolution check with IP pinning in `safe-fetch.ts`. Block internal IPv4/IPv6 ranges and cloud metadata endpoints. |
| **Private Data Leak via OG or API** | Medium | High | Centralize all sanitization in `privacy.ts`. Ensure metadata generator functions pass records through `toPublicProfile` and `toPublicProject`. |
| **Unvetted Sign-in Bypass** | Low | High | Enforce whitelist check in Better Auth user creation hook, OAuth callback, and credentials verification. |
| **Insecure Iframe Injection** | Medium | Medium | Do not proxy arbitrary HTML through the primary domain. Inspect target headers (`X-Frame-Options`, `CSP`) server-side; if blocked, render high-res screenshot fallback. |
| **Token Exposure in Migration** | Medium | High | Run migration script locally or via secure CLI with dry-run support. Re-encrypt tokens in-memory without logging plaintext tokens. |

---

## 7. Migration & Rollback Strategy

1. **Dual System Operation:** The existing Django app and database remain completely untouched.
2. **Idempotent Migration Script (`scripts/migrate-from-django.ts`):**
   - Connects to `OLD_DATABASE_URL` (read-only).
   - Reads `auth_user`, `api_profile`, `api_project`, `api_authorizedemail`, `api_figmatoken`, `api_figmafile`.
   - Decrypts Fernet tokens using `OLD_DJANGO_SECRET_KEY` and re-encrypts using AES-256-GCM into the new schema.
   - Converts comma-delimited strings (`skills`, `technologies`) into native PostgreSQL text arrays.
   - Maps users by verified email into Better Auth tables.
   - Supports `--dry-run` to report entity counts and schema checks before execution.
3. **Rollback Plan:**
   - Keep old Vercel deployment and database active for 30 days post-cutover.
   - DNS cutover can be reverted in minutes if unforeseen regressions occur.
