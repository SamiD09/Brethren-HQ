# BrethrenHQ (Next.js Rebuild)

BrethrenHQ is a private portfolio, directory, and collaboration platform for an invited collective of software engineers and designers.

This application is a complete ground-up rebuild replacing the legacy React (Vite) + Django/DRF architecture with a single full-stack Next.js application, an understated workshop-notebook visual identity, and a plain-spoken human voice.

---

## 1. Stack & Architecture

- **Framework:** Next.js 16 (App Router, React 19, Turbopack, TypeScript strict), Node runtime.
- **Database:** PostgreSQL on Neon via Drizzle ORM (`@neondatabase/serverless`) + `drizzle-kit`.
- **Authentication:** Better Auth with database-backed sessions in `HttpOnly`, `Secure`, `SameSite=Lax` cookies. No JWTs or tokens in browser localStorage.
- **Invite Whitelist:** Strict case-insensitive check on `authorized_email` table. Unauthorized signups are redirected to `/access-denied`.
- **Integrations:**
  - GitHub: Repository imports via Better Auth GitHub OAuth token.
  - Figma: File inspection and frame thumbnail export with AES-256-GCM encrypted tokens.
  - Cloudinary: Direct client-to-CDN signed uploads for avatars and project screenshots.
- **Security:**
  - Strict SSRF protection (`src/server/safe-fetch.ts`) with DNS IP pinning and blocked private CIDR ranges.
  - AES-256-GCM token encryption (`src/server/encryption.ts`) with key versioning.
  - Centralized privacy rules (`src/server/privacy.ts`).
- **Styling:** Tailwind CSS v4, custom CSS variables (`paper`, `surface`, `ink`, `muted`, `line`, `ember`, `moss`), Newsreader serif headings, Instrument Sans body, JetBrains Mono metadata.
- **Quality Assurance:** Vitest + React Testing Library (96 unit tests), Playwright (E2E), ESLint 9 flat config.

---

## 2. Quickstart

### Prerequisites
- Node.js 20+
- pnpm 9+
- A Neon PostgreSQL database (or local Postgres instance)

### Setup Instructions

1. **Clone & install dependencies:**
   ```bash
   cd brethrenhq-next
   pnpm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Neon database connection URL, Better Auth secret, encryption key, and OAuth keys.

3. **Initialize database schema:**
   ```bash
   pnpm db:push
   ```

4. **Seed database with initial admin and sample data:**
   ```bash
   pnpm db:seed
   ```

5. **Start local development server:**
   ```bash
   pnpm dev
   ```
   Open `http://localhost:3000` to view the application.

---

## 3. Available Scripts

| Script | Command | Purpose |
| :--- | :--- | :--- |
| **Development** | `pnpm dev` | Starts local Next.js dev server with Turbopack |
| **Typecheck** | `pnpm typecheck` | Validates TypeScript types across the entire project |
| **Lint** | `pnpm lint` | Runs ESLint 9 checks |
| **Unit Tests** | `pnpm test` | Runs 96 Vitest unit tests |
| **Test Watch** | `pnpm test:watch` | Runs Vitest in interactive watch mode |
| **E2E Tests** | `pnpm test:e2e` | Runs Playwright end-to-end tests |
| **Build** | `pnpm build` | Compiles optimized Next.js production build |
| **DB Generate** | `pnpm db:generate` | Generates Drizzle SQL migrations |
| **DB Migrate** | `pnpm db:migrate` | Applies pending Drizzle migrations |
| **DB Push** | `pnpm db:push` | Pushes schema directly to Neon database |
| **DB Studio** | `pnpm db:studio` | Launches Drizzle Studio database UI |
| **DB Seed** | `pnpm db:seed` | Seeds database with initial members and sample projects |
| **Django Migration** | `pnpm tsx scripts/migrate-from-django.ts --dry-run` | Runs migration from legacy Django database |

---

## 4. Key Project Structure

```
brethrenhq-next/
├── design/                 # Design system specifications & SVG logo options
├── public/                 # Static brand assets (favicon, apple-touch-icon, logos)
├── scripts/                # Database migration scripts (Django Fernet -> AES-256-GCM)
├── src/
│   ├── app/                # App Router pages, layouts, and API route handlers
│   │   ├── api/
│   │   │   ├── auth/       # Better Auth endpoints
│   │   │   ├── integrations/# Figma OAuth, OG scraper
│   │   │   ├── og/         # Dynamic Open Graph card generation routes
│   │   │   └── upload/     # Signed Cloudinary upload endpoints
│   │   ├── admin/          # Role-gated administration console
│   │   ├── brothers/       # Member ledger directory
│   │   ├── profile/        # Member profile views & workshop editor
│   │   ├── project/        # Individual project showcase detail view
│   │   ├── projects/       # Public workshop projects catalogue
│   │   ├── layout.tsx      # Root layout with fonts, theme script, and shell
│   │   └── page.tsx        # Homepage with recent work and workshop principles
│   ├── components/         # Reusable UI & shared components
│   │   ├── admin/          # Admin console components
│   │   ├── profile/        # Profile forms, avatar cropper, projects manager
│   │   ├── shared/         # Navbar, footer, logo, project-card, theme toggle
│   │   └── ui/             # Restyled design system components (buttons, badges, modals, etc.)
│   ├── lib/                # Client utilities, env validation, copy system, Zod schemas
│   └── server/             # Server modules
│       ├── actions/        # Next.js Server Actions (profile, project, figma, admin)
│       ├── auth/           # Better Auth setup, whitelist hook, slug generator
│       ├── db/             # Drizzle client, queries, and schema definition
│       ├── integrations/   # Figma API, GitHub API, Cloudinary signer, safe scraper
│       ├── encryption.ts   # AES-256-GCM authenticated token encryption
│       ├── fernet.ts       # Django Fernet token decryptor
│       ├── privacy.ts      # Centralized privacy boundary (toPublicProfile, toPublicProject)
│       ├── rate-limiter.ts # Sliding-window rate limiter
│       └── safe-fetch.ts   # SSRF-hardened fetcher with DNS IP pinning
└── tests/
    ├── e2e/                # Playwright end-to-end tests
    └── unit/               # Vitest unit test suites
```
