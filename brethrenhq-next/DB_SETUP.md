# BrethrenHQ Database Setup & Multi-Branch Architecture Guide

This document specifies the database topology, Neon branch isolation strategy, connection configuration, safety guards, and operational workflows for BrethrenHQ.

---

## 1. Architecture & Neon Project Topology

BrethrenHQ uses **PostgreSQL on Neon** (Serverless Lakebase Postgres) with complete environment isolation via Neon database branching. Each development environment has its own isolated branch, preventing schema collisions, test pollution, or accidental modifications to production data.

- **Neon Project ID:** `super-shape-49592564`
- **Neon Project Name:** `neon-brethrenhq`
- **Region:** AWS `us-east-1` (`c-7.us-east-1.aws.neon.tech`)
- **Database Name:** `neondb`
- **Default Role:** `neondb_owner`

### Branch Mapping

| Environment | Branch Name | Branch ID | Endpoint ID | Pooled Hostname (`DATABASE_URL`) | Direct Hostname (`DATABASE_URL_UNPOOLED`) | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Production** | `main` | `br-cool-shape-apa4j8gt` | `ep-raspy-wildflower-apfwiwux` | `ep-raspy-wildflower-apfwiwux-pooler.c-7.us-east-1.aws.neon.tech` | `ep-raspy-wildflower-apfwiwux.c-7.us-east-1.aws.neon.tech` | Live Vercel production deployment (`brethrenhq.xyz`). Guarded against all automated seed/test runs. |
| **Development** | `dev` | `br-odd-field-apt2x5zt` | `ep-twilight-meadow-ap0dfits` | `ep-twilight-meadow-ap0dfits-pooler.c-7.us-east-1.aws.neon.tech` | `ep-twilight-meadow-ap0dfits.c-7.us-east-1.aws.neon.tech` | Local manual testing (`pnpm dev`), UI previews, and developer feature work. |
| **Testing / CI** | `test` | `br-small-sea-ap83xf1q` | `ep-long-night-ap90vws9` | `ep-long-night-ap90vws9-pooler.c-7.us-east-1.aws.neon.tech` | `ep-long-night-ap90vws9.c-7.us-east-1.aws.neon.tech` | Automated Playwright e2e tests (`pnpm test:e2e`) and CI pipelines. Completely isolated from dev data. |

---

## 2. Connection Rules: Pooled vs. Direct (Unpooled)

To guarantee optimal performance, connection re-use, and migration compatibility, connections are strictly divided:

1. **Next.js Web Application Runtime (`DATABASE_URL`):**
   - **Connection Mode:** Pooled (`-pooler` hostname)
   - **Driver:** `@neondatabase/serverless` using the Neon HTTP adapter (`drizzle-orm/neon-http`).
   - **Why:** The pooled connection multiplexes connections through PgBouncer, preventing connection starvation during bursts of serverless requests on Vercel or Turbopack reloads.

2. **Drizzle Kit Migrations, Introspect, and Studio (`DATABASE_URL_UNPOOLED`):**
   - **Connection Mode:** Direct / Unpooled (standard hostname without `-pooler`)
   - **Driver:** Native PostgreSQL direct socket connection configured in `drizzle.config.ts`.
   - **Why:** Migration tools and schema introspection require session-level transactional commands, advisory locks, and prepared statements that can be incompatible with transaction-mode poolers.

---

## 3. Security Guards & Production Safeguards

To prevent catastrophic operations against live data, the codebase implements strict guards in `src/server/db/guards.ts`:

### 3.1 `ALLOWED_DB_HOSTS` Allowlist
All seeding, Playwright test runs, and destructive commands require the target host to match `ALLOWED_DB_HOSTS`:
```bash
ALLOWED_DB_HOSTS="ep-twilight-meadow-ap0dfits*,ep-long-night-ap90vws9*,localhost,127.0.0.1"
```
If a command is invoked with an empty or unallowlisted host, `assertDatabaseHostAllowed` throws immediately:
```
[DATABASE HOST GUARD] Host 'ep-unknown-...' is NOT allowlisted in ALLOWED_DB_HOSTS for operation 'seed'. Refusing execution.
```

### 3.2 Hardcoded Production Blocking
Any connection containing the production endpoint ID (`ep-raspy-wildflower-apfwiwux`) or resolving to production mode is unconditionally blocked from:
- Running `pnpm db:seed`
- Running Playwright e2e tests
- Running `drizzle-kit drop` or `drizzle-kit push`
- Executing destructive truncate/drop queries

### 3.3 Dev Runtime Startup Diagnostic
On local development startup (`pnpm dev`), `src/server/auth/startup-check.ts` runs a diagnostic and prints a server banner:
- Active Neon branch and database host
- Connection type (Pooled vs Direct)
- Verification that all 5 core auth tables (`user`, `session`, `account`, `verification`, `authorized_email`) exist
- Total authorized email count (with a critical warning if empty, preventing invite-only lockouts)
- OAuth provider configuration status

---

## 4. How to Reset the `dev` Branch

If you need to reset the local development database to a pristine state:

### Method A: Fast Re-seed (Preserves Schema)
Runs the guarded, idempotent seed script:
```bash
cd brethrenhq-next
pnpm db:seed
```
This upserts the administrator (`ADMIN_EMAIL`), workshop brothers, sample projects, and authorized emails.

### Method B: Full Branch Reset from Parent (`main`) via Neon CLI
To wipe the branch and sync it to the exact production snapshot:
```bash
# 1. Reset dev branch to parent main
neon branch reset dev --parent main --project-id super-shape-49592564

# 2. Re-apply any pending migrations
pnpm db:migrate

# 3. Seed dev branch
pnpm db:seed
```

### Method C: Reset via Neon Console
1. Open the [Neon Console](https://console.neon.tech).
2. Select project **neon-brethrenhq** (`super-shape-49592564`).
3. Click **Branches** in the sidebar.
4. Select the **dev** branch.
5. In the top-right menu, select **Reset from parent**, choose **main**, and confirm.

---

## 5. How to Create or Recreate the `test` Branch

If the `test` branch is deleted or needs a fresh baseline for CI:

### Via Neon CLI:
```bash
neon branch create --name test --parent main --project-id super-shape-49592564
```

### Via Neon Console:
1. Open project `neon-brethrenhq` -> **Branches**.
2. Click **Create Branch**.
3. Name: `test` | Parent: `main`.
4. Copy the connection string into `brethrenhq-next/.env`:
   - `TEST_DATABASE_URL="postgresql://neondb_owner:<pwd>@ep-long-night-ap90vws9-pooler.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require"`
   - `TEST_DATABASE_URL_UNPOOLED="postgresql://neondb_owner:<pwd>@ep-long-night-ap90vws9.c-7.us-east-1.aws.neon.tech/neondb?sslmode=require"`

### Initialize Test Branch:
```bash
DATABASE_URL="$TEST_DATABASE_URL" pnpm db:migrate
DATABASE_URL="$TEST_DATABASE_URL" pnpm db:seed
```

---

## 6. Manual Setup Steps for the Administrator

The following steps require administrator access and must be configured manually:

### 1. Vercel Production Environment Variables
In the [Vercel Project Dashboard](https://vercel.com) under **Settings &rarr; Environment Variables**, verify:
- `DATABASE_URL`: Set to the **production pooled host** (`ep-raspy-wildflower-apfwiwux-pooler.c-7.us-east-1.aws.neon.tech`).
- `DATABASE_URL_UNPOOLED`: Set to the **production direct host** (`ep-raspy-wildflower-apfwiwux.c-7.us-east-1.aws.neon.tech`).
- `BETTER_AUTH_URL`: `https://brethrenhq.xyz`
- `NEXT_PUBLIC_APP_URL`: `https://brethrenhq.xyz`
- `ALLOWED_DB_HOSTS`: Empty or omit in production (so seed/destructive tools cannot run).

### 2. OAuth Provider Callbacks
Ensure the following callback URLs are registered in your OAuth provider developer consoles:

| Provider | Local Dev Redirect URI | Production Redirect URI |
| :--- | :--- | :--- |
| **GitHub** | `http://localhost:3000/api/auth/callback/github` | `https://brethrenhq.xyz/api/auth/callback/github` |
| **Google** | `http://localhost:3000/api/auth/callback/google` | `https://brethrenhq.xyz/api/auth/callback/google` |
| **Figma** | `http://localhost:3000/api/integrations/figma/callback` | `https://brethrenhq.xyz/api/integrations/figma/callback` |

*(Note: Old Django endpoints used `/accounts/<provider>/login/callback/`. Update all consoles to the new `/api/auth/callback/<provider>` paths).*

### 3. Authorizing Your Personal Admin Email
To authorize an additional administrator email without committing credentials:
```bash
cd brethrenhq-next
ADMIN_EMAIL="your-email@example.com" pnpm auth:add-admin
```
Or set `ADMIN_EMAIL` in `.env` and run `pnpm db:seed`.
