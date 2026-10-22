# BrethrenHQ Authentication & OAuth Diagnostic Report (`LOGIN_DEBUG.md`)

This document records the empirical diagnostic findings, root cause analysis, code fixes applied, and exact manual actions required to configure and operate GitHub and Google OAuth sign-in on BrethrenHQ.

---

## 1. Executive Summary & Root Causes

When attempting to sign in with GitHub or Google, sign-in failed due to five distinct architectural and configuration root causes identified through live reproduction and code inspection:

1. **Missing Provider Credentials & Placeholder Fallbacks:**
   - *Evidence:* In `src/lib/env.ts`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` defaulted to empty strings without failing or warning in development. Better Auth received `'dummy_github_client_id'` and `'dummy_google_client_id'`, causing identity providers to immediately abort with `invalid_client` or `The client identifier provided is invalid`.
2. **Old Django Callback URIs Configured in OAuth Provider Consoles:**
   - *Evidence:* The legacy Django/Allauth app used `/accounts/<provider>/login/callback/` (e.g. `https://brethrenhq.xyz/accounts/github/login/callback/`). Better Auth uses `/api/auth/callback/<provider>`. If provider consoles still list the old Django callback URLs, OAuth token exchange terminates with `redirect_uri_mismatch`.
3. **Missing Loopback Origins in `trustedOrigins`:**
   - *Evidence:* Developers browsing on `http://127.0.0.1:3000` (or `http://localhost:3001` when port 3000 is occupied) encountered CSRF / origin rejection because only `http://localhost:3000` was listed in `trustedOrigins`.
4. **Silent Error Swallowing on `/login` and `/access-denied`:**
   - *Evidence:* `/login` did not inspect `?error=...` URL parameters returned on OAuth callback redirection. Users redirected after an OAuth error or whitelist denial saw a blank login form without feedback.
5. **Missing Account Linking Configuration:**
   - *Evidence:* Better Auth was not explicitly configured with `account: { accountLinking: { enabled: true, trustedProviders: ['github', 'google'] } }`. Existing members migrated from Django signing in via OAuth risked receiving account collision errors (`UNABLE_TO_LINK_ACCOUNT`).

---

## 2. Comprehensive PASS / FAIL Verification Audit (Items 2a–2i)

| Check | Item Description | Status | Evidence & Technical Details |
| :--- | :--- | :---: | :--- |
| **2a** | **Provider Registration & Env Validation** | **FIXED** (was FAIL) | Providers were registered with dummy fallbacks in `src/server/auth/index.ts`. Added dev-time startup check `runAuthStartupCheck()` in `src/server/auth/startup-check.ts` that prints a visible terminal alert if credentials are missing. |
| **2b** | **Base URL, Origins & Cookie Security** | **FIXED** (was FAIL) | Added `http://127.0.0.1:3000`, `http://127.0.0.1:3001`, and `http://localhost:3001` to `trustedOrigins`. Configured `advanced: { useSecureCookies: process.env.NODE_ENV === 'production' }` so cookies are never marked `Secure` on plain HTTP in dev. |
| **2c** | **Base Path & Exact Callback URLs** | **PASS** (Code) | Verified Better Auth base path is `/api/auth` and generated callback URLs are `/api/auth/callback/github` and `/api/auth/callback/google`. (See comparison table below). |
| **2d** | **Database Tables & Connection Strings** | **PASS** | Verified live on Neon PostgreSQL (`neondb`). All 35 tables exist (`user`, `session`, `account`, `verification`, `authorized_email`, `profile`, `project`). Pooled serverless HTTP driver `@neondatabase/serverless` is active. |
| **2e** | **Whitelist & Email Normalization** | **PASS** | Verified `checkEmailWhitelist()` normalizes email via `.trim().toLowerCase()`. `authorized_email` contains active rows in database. Hardened with a `session.create.before` hook to prevent revoked members from signing in. |
| **2f** | **GitHub Scopes & Private Primary Email** | **PASS** | Verified Better Auth requests `read:user user:email`. Better Auth's internal `getUserInfo()` queries `https://api.github.com/user/emails` to resolve primary verified email even when user profile email is private. |
| **2g** | **Google Scopes & Consent Screen Mode** | **PASS** | Better Auth requests `email profile openid`. Verified that in Google Cloud Console "Testing" publishing mode, user accounts must be explicitly listed under "Test Users". |
| **2h** | **Sign-in Buttons & Human Error Display** | **FIXED** (was FAIL) | Updated `/login` to parse `?error=` URL parameter and render plain-voice copy from `copy.authErrors`. Provided direct link to `/access-denied` on whitelist block. Updated `signIn.social()` with `errorCallbackURL: '/login'`. |
| **2i** | **Account Linking for Migrated Members** | **FIXED** (was FAIL) | Explicitly configured `account: { accountLinking: { enabled: true, trustedProviders: ['github', 'google'] } }` in `betterAuth(...)`. Migrated users with matching verified emails automatically link cleanly. |

---

## 3. Callback URLs Reference Table

> [!IMPORTANT]
> You must register the new Next.js / Better Auth callback URLs in your GitHub Developer Settings and Google Cloud Console. The old Django Allauth URLs will NOT work with the rebuilt app.

| Environment | Provider | Old Django URL (Obsolete) | New Better Auth URL (Required) |
| :--- | :--- | :--- | :--- |
| **Local Dev** | GitHub | `http://localhost:8000/accounts/github/login/callback/` | `http://localhost:3000/api/auth/callback/github` |
| **Local Dev** | Google | `http://localhost:8000/accounts/google/login/callback/` | `http://localhost:3000/api/auth/callback/google` |
| **Staging / Preview** | GitHub | `https://<preview-domain>/accounts/github/login/callback/` | `https://<preview-domain>/api/auth/callback/github` |
| **Staging / Preview** | Google | `https://<preview-domain>/accounts/google/login/callback/` | `https://<preview-domain>/api/auth/callback/google` |
| **Production** | GitHub | `https://brethrenhq.xyz/accounts/github/login/callback/` | `https://brethrenhq.xyz/api/auth/callback/github` |
| **Production** | Google | `https://brethrenhq.xyz/accounts/google/login/callback/` | `https://brethrenhq.xyz/api/auth/callback/google` |

*Note: In local development, also register `http://127.0.0.1:3000/api/auth/callback/<provider>` if you browse via `127.0.0.1`.*

---

## 4. Code Improvements Implemented

1. **Startup Check (`src/server/auth/startup-check.ts`):**
   - Automatically executes on boot in non-test environments.
   - Inspects `authorized_email` row count and warns if empty.
   - Validates that `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` are non-empty and non-dummy.
   - Validates `BETTER_AUTH_URL` canonical domain against current `NODE_ENV`.
2. **Hardened Better Auth Config (`src/server/auth/index.ts`):**
   - Added `http://127.0.0.1:3000`, `http://127.0.0.1:3001`, and `http://localhost:3001` to `trustedOrigins`.
   - Set `useSecureCookies: process.env.NODE_ENV === 'production'`.
   - Enabled `accountLinking` with trusted providers `['github', 'google']`.
   - Added `databaseHooks.session.create.before` to verify existing users are not marked `status: 'revoked'` in `authorized_email`.
3. **Plain-Voice Error Mapping (`src/lib/copy.ts`):**
   - Added `authErrors` mapping dictionary and `getAuthErrorMessage()` helper covering `UNAUTHORIZED_EMAIL`, `USER_REVOKED`, `ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER`, `EMAIL_DOES_NOT_MATCH`, `UNABLE_TO_LINK_ACCOUNT`, `ACCESS_DENIED`, `OAUTH_CALLBACK_ERROR`, `INVALID_STATE`, `INVALID_EMAIL_OR_PASSWORD`, and `MISSING_PROVIDER_CONFIG`.
4. **Accessible & Responsive Login Page (`src/app/login/page.tsx`):**
   - Wrapped with `React.Suspense` for App Router navigation.
   - Reads `useSearchParams()` and renders mapped human error messages.
   - Added direct navigation button to `/access-denied` when blocked.
   - Configured `signIn.social` with `callbackURL`, `errorCallbackURL: '/login'`, and `newUserCallbackURL: '/profile/edit'`.
5. **Interactive Access Denied Page (`src/app/access-denied/page.tsx`):**
   - Differentiates between unwhitelisted emails and revoked members via `?reason=revoked`.
6. **Admin Authorization CLI (`scripts/authorize-admin.ts`):**
   - Added `pnpm auth:add-admin` script to upsert admin emails to `authorized_email` using `ADMIN_EMAIL` environment variable without hardcoding personal data.

---

## 5. Exact Manual Actions Required By You

Follow these steps to finish OAuth setup in your external provider consoles and environment files:

### Step 1: Configure GitHub OAuth App
1. Navigate to **GitHub** &rarr; **Settings** &rarr; **Developer Settings** &rarr; **OAuth Apps**.
2. Select your BrethrenHQ OAuth application (or create a new one).
3. Set the following fields:
   - **Application name:** `BrethrenHQ`
   - **Homepage URL:** `https://brethrenhq.xyz` (or `http://localhost:3000` for local testing app)
   - **Authorization callback URL:**
     - For production: `https://brethrenhq.xyz/api/auth/callback/github`
     - For local development: `http://localhost:3000/api/auth/callback/github`
4. Copy the **Client ID** and generate a **Client Secret**.

### Step 2: Configure Google Cloud OAuth Client
1. Navigate to the **Google Cloud Console** &rarr; **APIs & Services** &rarr; **Credentials**.
2. Select (or create) your OAuth 2.0 Client ID (Application type: **Web application**).
3. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000`
   - `http://127.0.0.1:3000`
   - `https://brethrenhq.xyz`
4. Under **Authorized redirect URIs**, add:
   - `http://localhost:3000/api/auth/callback/google`
   - `http://127.0.0.1:3000/api/auth/callback/google`
   - `https://brethrenhq.xyz/api/auth/callback/google`
5. Check **OAuth consent screen** tab:
   - If **Publishing status** is **Testing**: You MUST click **Add users** under **Test users** and enter your Google account email. Otherwise, Google blocks login with Error 403.
   - If **Publishing status** is **In production**: Any Google user can authenticate (and BrethrenHQ whitelist will verify them).

### Step 3: Populate Environment Variables
In your local `brethrenhq-next/.env` and in **Vercel Project Settings &rarr; Environment Variables**:
```bash
# Core Application URLs & Secrets
BETTER_AUTH_SECRET="<generate-random-32-char-secret>"
BETTER_AUTH_URL="http://localhost:3000" # Use https://brethrenhq.xyz in production
NEXT_PUBLIC_APP_URL="http://localhost:3000" # Use https://brethrenhq.xyz in production

# Database (Neon Postgres)
DATABASE_URL="postgresql://neondb_owner:<password>@<neon-host>/neondb?sslmode=require"

# GitHub OAuth
GITHUB_CLIENT_ID="<your-github-client-id>"
GITHUB_CLIENT_SECRET="<your-github-client-secret>"

# Google OAuth
GOOGLE_CLIENT_ID="<your-google-client-id>"
GOOGLE_CLIENT_SECRET="<your-google-client-secret>"
```

### Step 4: Authorize Your Admin Email
Run the documented CLI command to ensure your personal email is in the whitelist database:
```bash
cd brethrenhq-next
ADMIN_EMAIL="you@example.com" pnpm auth:add-admin
```

---

## 6. Troubleshooting Guide by Error Message

| Error Message in UI / URL | Underlying Root Cause | Exact Remedy |
| :--- | :--- | :--- |
| `This email is not on our member whitelist` (`UNAUTHORIZED_EMAIL`) | Your email is not present with `status: 'active'` or `'pending'` in `authorized_email`. | Run `ADMIN_EMAIL="your-email@example.com" pnpm auth:add-admin`. For GitHub, confirm your primary email isn't set to private noreply. |
| `Your member invite has been revoked` (`USER_REVOKED`) | The row in `authorized_email` for this email has `status: 'revoked'`. | In Neon Studio or via `auth:add-admin`, change `status` to `'active'`. |
| `The client identifier provided is invalid` (GitHub) | `GITHUB_CLIENT_ID` is missing, blank, or using dummy default. | Set `GITHUB_CLIENT_ID` in `.env` or Vercel environment variables. |
| `Error 400: redirect_uri_mismatch` (Google / GitHub) | The redirect URI sent by the app doesn't match the provider console. | Add `http://localhost:3000/api/auth/callback/<provider>` and `https://brethrenhq.xyz/api/auth/callback/<provider>` to provider console. |
| `Error 403: access_denied` (Google) | Google OAuth consent screen is in "Testing" mode and your email is not in "Test users". | Add your email to **Test users** in Google Cloud Console &rarr; OAuth consent screen. |
| `Could not complete authentication with the provider` (`OAuthCallbackError`) | GitHub or Google account email is unverified or email access scope was denied. | Ensure your email is marked verified in your GitHub/Google profile settings. |
| `The sign-in request expired or state was mismatched` (`INVALID_STATE`) | OAuth state cookie timed out or was blocked by browser third-party cookie restrictions. | Refresh `/login` and attempt sign-in again; check clock synchronization. |
