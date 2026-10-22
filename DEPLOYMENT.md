# BrethrenHQ Deployment & Cutover Guide (DEPLOYMENT.md)

This document provides a production runbook for deploying the rebuilt BrethrenHQ application to Vercel with Neon PostgreSQL, executing the Django data migration, and cutting over DNS with zero downtime.

---

## 1. Hosting Architecture & Prerequisites

- **Platform:** Vercel (Next.js App Router on Node.js runtime).
- **Database:** Neon PostgreSQL (Serverless / Pooled connection string).
- **Asset Storage:** Cloudinary (Signed client uploads).
- **Domain:** `brethrenhq.xyz`.

---

## 2. OAuth Provider Configuration Checklist

Before cutting over traffic, verify that all external OAuth providers have authorized the production and preview callback URLs.

### 2.1 GitHub OAuth Application
In your GitHub Organization / Developer Settings:
- **Homepage URL:** `https://brethrenhq.xyz`
- **Authorization Callback URL:** `https://brethrenhq.xyz/api/auth/callback/github`
- *(Optional for preview deployments)*: `https://*.vercel.app/api/auth/callback/github`

### 2.2 Google Cloud Console (OAuth 2.0 Client)
In Google Cloud Console -> APIs & Services -> Credentials:
- **Authorized JavaScript origins:**
  - `https://brethrenhq.xyz`
- **Authorized redirect URIs:**
  - `https://brethrenhq.xyz/api/auth/callback/google`

### 2.3 Figma Developer App
In Figma -> Account Settings -> Developer Apps:
- **Redirect URI:** `https://brethrenhq.xyz/api/integrations/figma/callback`
- **Scope required:** `files:read`

---

## 3. Production Environment Variables Checklist

Add the following environment variables in the Vercel Project Settings (Environment Variables):

| Variable Name | Environment | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | Production, Preview | Neon PostgreSQL pooled connection string (with `?sslmode=require`) |
| `BETTER_AUTH_SECRET` | Production, Preview | 32+ character random secret for signing session cookies |
| `BETTER_AUTH_URL` | Production | `https://brethrenhq.xyz` (or dynamic Vercel URL in preview) |
| `ENCRYPTION_KEY` | Production, Preview | 64-character hex key (32 bytes) for AES-256-GCM Figma token encryption |
| `GITHUB_CLIENT_ID` | Production, Preview | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | Production, Preview | GitHub OAuth App Client Secret |
| `GOOGLE_CLIENT_ID` | Production, Preview | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Production, Preview | Google OAuth Client Secret |
| `FIGMA_CLIENT_ID` | Production, Preview | Figma App Client ID |
| `FIGMA_CLIENT_SECRET` | Production, Preview | Figma App Client Secret |
| `FIGMA_REDIRECT_URI` | Production | `https://brethrenhq.xyz/api/integrations/figma/callback` |
| `CLOUDINARY_CLOUD_NAME` | Production, Preview | Cloudinary account cloud name |
| `CLOUDINARY_API_KEY` | Production, Preview | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Production, Preview | Cloudinary API Secret for server-side upload signing |
| `NEXT_PUBLIC_APP_URL` | Production | `https://brethrenhq.xyz` |
| `OLD_DATABASE_URL` | Production (Temporary) | Legacy Django database connection URL for data migration |
| `OLD_DJANGO_SECRET_KEY` | Production (Temporary) | Django `SECRET_KEY` used to decrypt legacy Fernet tokens |

---

## 4. Migration & Cutover Runbook

### Step 1: Initialize Neon Database Schema
From your deployment workstation:
```bash
cd brethrenhq-next
pnpm install
pnpm db:push
```
Verify all 10 tables are present in Neon: `user`, `session`, `account`, `verification`, `authorized_email`, `profile`, `project`, `figma_connection`, `figma_file`, `audit_log`.

### Step 2: Execute Migration Dry Run
Validate data extraction and Fernet token re-encryption without database writes:
```bash
pnpm tsx scripts/migrate-from-django.ts --dry-run
```
Review the console summary:
- Check that all whitelist emails, users, and projects are detected.
- Confirm zero token decryption failures.

### Step 3: Execute Live Data Migration
Apply the data migration to populate the production database:
```bash
pnpm tsx scripts/migrate-from-django.ts
```

### Step 4: Deploy Next.js to Vercel
Link and deploy the application:
```bash
vercel --prod
```
Verify that the build completes with zero errors and all routes are optimized.

### Step 5: DNS Cutover
In your DNS provider (e.g. Cloudflare, Namecheap):
1. Lower TTL on `brethrenhq.xyz` to 300 seconds (5 minutes).
2. Point root `@` and `www` records to Vercel's Edge Network:
   - `CNAME` for `www` -> `cname.vercel-dns.com`
   - `A` record for `@` -> `76.76.21.21`
3. Verify SSL certificate issuance in the Vercel dashboard.

### Step 6: Post-Cutover Smoke Tests
- [ ] Visit `https://brethrenhq.xyz` — verify paper/ink design system and live recent projects.
- [ ] Browse `https://brethrenhq.xyz/brothers` — verify member directory ledger and search.
- [ ] Browse `https://brethrenhq.xyz/projects` — verify project catalogue and type filters.
- [ ] Sign in with an authorized email — verify HttpOnly session cookie without localStorage tokens.
- [ ] Visit `/profile/edit` — verify profile updates, skills tagger, and signed Cloudinary avatar upload.
- [ ] Access `/admin` — verify role gating, whitelist management, and audit log ledger.
- [ ] Test unwhitelisted sign-in — verify immediate redirect to `/access-denied`.

---

## 5. Rollback Plan

The legacy Django and React codebases in `backend/` and `frontend/` remain completely intact and untouched.

If an unexpected critical failure occurs during cutover:
1. Revert DNS records to point back to the legacy server IP / load balancer.
2. Because the legacy database was read in read-only mode during migration, the old system will continue functioning immediately with zero data loss.
3. Investigate issues in the Next.js staging environment before scheduling a new cutover window.
