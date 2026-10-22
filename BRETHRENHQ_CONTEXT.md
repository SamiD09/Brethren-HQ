# BRETHRENHQ — Complete Project Context & Architecture Brief

> **Confidentiality & Security Note:** This document contains technical specifications, architectural details, schema definitions, and integration workflows for the BrethrenHQ codebase. No credentials, tokens, or private secrets are included. All environment variable references are name-only.

---

## 1. APP OVERVIEW

### 1.1 Purpose & Problem Statement
**BrethrenHQ** (`brethrenhq.xyz`) is an invite-only portfolio, directory, and collaboration platform tailored for a private brotherhood/collective of software developers and digital designers ("Brothers"). 

The core problems it solves:
- **Fragmented Identity:** Developers and designers typically have work scattered across GitHub repos, Figma canvas files, and live deployment URLs. BrethrenHQ provides a unified profile combining code repositories, UI design prototypes, live web demos, skills, and direct contact avenues (LinkedIn, Twitter/X, GitHub, WhatsApp, email).
- **Private Community Showcase:** Unlike public portfolio networks (e.g., Behance, Dribbble) or broad developer networks, BrethrenHQ is a gated ecosystem. Membership and sign-in are strictly restricted via an email whitelist (`AuthorizedEmail`), ensuring high trust and curated collaboration among vetted members.
- **Interactive Multi-Source Previews:** Rather than simple static image uploads, BrethrenHQ provides automated OpenGraph scraping, live iframe proxying, and automated screenshot rendering (via Microlink API) so community members can interact with and inspect projects directly.

### 1.2 User Roles & Access Control
Based on concrete model implementations in `backend/api/models.py`, `backend/api/permissions.py`, and `backend/api/adapters.py`, the system enforces three distinct access tiers:

1. **Visitor / Public (Unauthenticated):**
   - Can access the landing page (`/`), member list (`/brothers`), public projects directory (`/projects`), individual project detail view (`/project/:id`), public profiles (`/profile/:username`), terms (`/terms`), and privacy policy (`/privacy`).
   - Data is restricted via `ProfilePublicSerializer` and `ProjectListSerializer`: personal emails, hidden social/WhatsApp links, and private projects are automatically stripped from API responses.
2. **Member ("Brother") (Authenticated, Non-Staff):**
   - Must have an email address present in the `AuthorizedEmail` database table to complete OAuth registration/login.
   - Has full CRUD permissions on their own `Profile`, `Project` entries, and `FigmaFile` imports.
   - Can connect and sync external accounts: **GitHub** (via Allauth / GitHub API), **Google** (via Allauth), and **Figma** (via custom encrypted OAuth 2.0 implementation).
   - Can upload profile avatars and project thumbnail images (processed and stored in Cloudinary).
   - Can toggle public/private visibility on their profile, specific social handles, location, email, and individual projects.
3. **Administrator / Staff (`User.is_staff = True` / `is_superuser = True`):**
   - Access to Django Admin (`/admin/`) with customized admin views for all models (`ProfileAdmin`, `ProjectAdmin`, `FigmaTokenAdmin`, `FigmaFileAdmin`, `AuthorizedEmailAdmin`).
   - Can authorize new members by adding their email addresses to `AuthorizedEmail`.
   - Has bypass read access to view all projects (including private projects) in `ProjectViewSet.get_queryset()`.

### 1.3 Current Project Stage
- **Stage: Late-Stage MVP / Early Production.**
- **Evidence:**
  - Deployed in production on Vercel (`brethrenhq.xyz`) with a dedicated Neon PostgreSQL database and Cloudinary storage.
  - Production-grade security hardening is active: Fernet symmetric encryption for stored Figma tokens, Server-Side Request Forgery (SSRF) filters preventing loopback/internal IP requests in preview fetchers, granular rate limiting (`throttles.py`), and HTTPS cookie protections.
  - Comprehensive privacy policy and terms pages exist to satisfy Google and Figma OAuth verification requirements.
  - *Tech Debt Indicators:* The test suite (`backend/api/tests.py`) is completely empty; frontend unit tests are not configured; account deletion is currently stubbed out in the UI; and an orphaned legacy project (`emberskysys`) is physically present inside the frontend component directory (gitignored).

---

## 2. TECH STACK

### 2.1 Core Languages, Frameworks & Versions
- **Frontend:**
  - **Framework:** React 19 (`react` ^19.2.6, `react-dom` ^19.2.6)
  - **Build Tool:** Vite 8 (`vite` ^8.0.12, `@vitejs/plugin-react` ^6.0.1)
  - **Routing:** React Router v7 (`react-router-dom` ^7.17.0)
  - **CSS & Design System:** Tailwind CSS v4 (`tailwindcss` ^4.3.0, `@tailwindcss/vite` ^4.3.0)
  - **Icons:** Lucide React (`lucide-react` ^1.17.0)
  - **HTTP Client:** Axios (`axios` ^1.17.0)
  - **Analytics / Metrics:** Vercel Speed Insights (`@vercel/speed-insights` ^2.0.0)
- **Backend:**
  - **Runtime & Language:** Python 3.12+ / 3.14 compatible
  - **Framework:** Django 5.2.15 (`Django==5.2.15`)
  - **API Layer:** Django REST Framework (`djangorestframework==3.15.1`)
  - **Authentication:** `djangorestframework-simplejwt==5.3.1`, `dj-rest-auth==6.0.0`, `django-allauth==0.63.2`, `PyJWT==2.9.0`
  - **Security & Cryptography:** `cryptography==44.0.0` (Fernet AES-128-CBC encryption)
  - **CORS Management:** `django-cors-headers==4.3.1`
  - **Filtering:** `django-filter==25.2`
  - **HTML Parsing & Web Scraping:** `beautifulsoup4==4.12.3`, `requests==2.32.3`
  - **Static Assets:** WhiteNoise (`whitenoise==6.9.0`)
- **Database:**
  - **Development:** SQLite3 (`backend/db.sqlite3`)
  - **Production:** Neon Serverless PostgreSQL (`psycopg2-binary==2.9.9`, `dj-database-url==2.3.0`)
- **Hosting & Infrastructure:**
  - **Platform:** Vercel
  - **Frontend Build:** `@vercel/static-build` (distDir: `frontend/dist`)
  - **Backend Serverless:** `@vercel/python` wrapping `backend/core/wsgi.py` as a serverless WSGI lambda function
- **Package Managers:**
  - Frontend: `npm` (Lockfile: `frontend/package-lock.json`)
  - Backend: `pip` (`backend/requirements.txt`)

### 2.2 Third-Party Services & External APIs
1. **Neon PostgreSQL:** Serverless cloud PostgreSQL database with connection pooling and branching.
2. **Cloudinary (`cloudinary==1.40.0`):** Cloud asset storage and transformation used for user profile avatar uploads (`brethren-hq/avatars`) and project thumbnail uploads (`brethren-hq/thumbnails`).
3. **GitHub REST API (`api.github.com`):** Used in `backend/api/views.py` (`GitHubReposView`, `GitHubStatusView`) to fetch public repositories, repo metadata, and primary email addresses using member OAuth tokens.
4. **Figma REST API (`api.figma.com/v1`):** Custom OAuth2 integration in `backend/api/figma_views.py` to inspect files (`/files/:key`), list frames/pages, query components count, export PNG thumbnail renders (`/images/:key`), and validate links.
5. **Microlink API (`api.microlink.io`):** Used in `backend/api/views.py` (`screenshot_preview`) to generate automated full-page screenshots of demo websites when no OpenGraph image is available.
6. **Google OAuth 2.0:** Handled via Django Allauth for single sign-on authentication.
7. **Apple Sign-In:** *Stubbed out in UI (`ConnectorCard name="Apple"`), not yet implemented in backend.*
8. **Payments / Email / SMS:** *Not found in codebase.* (Authentication emails are disabled; `ACCOUNT_EMAIL_VERIFICATION = 'none'`).

---

## 3. PROJECT STRUCTURE

### 3.1 Folder Tree
```text
Brethren HQ/
├── .agents/
│   └── skills/                  # Neon Agent Skills for AI assistants
├── .github/
│   └── dependabot.yml           # Automated dependency updates (npm, pip, actions)
├── backend/
│   ├── api/                     # Main Django REST application
│   │   ├── management/          # Custom CLI commands (seeding, OAuth setup, thumbnails)
│   │   ├── migrations/          # 13 Django database migrations
│   │   ├── adapters.py          # Allauth custom adapter enforcing email whitelist
│   │   ├── admin.py             # Django admin customizations and visual previews
│   │   ├── apps.py              # App config and signal/adapter registrations
│   │   ├── figma_views.py       # Figma OAuth2, file inspection, export & import logic
│   │   ├── models.py            # Data models: Profile, Project, FigmaToken, FigmaFile, AuthorizedEmail
│   │   ├── permissions.py       # Object-level DRF permissions (IsOwnerOrReadOnly)
│   │   ├── serializers.py       # DRF serializers (public vs owner representations)
│   │   ├── signals.py           # Auto-creates Profile upon social login; syncs avatars/usernames
│   │   ├── throttles.py         # Custom rate limiters for uploads, proxying, and repos
│   │   ├── urls.py              # API routes router and endpoint mappings
│   │   └── views.py             # Core REST views, ViewSets, SSRF guards, and image proxying
│   ├── core/                    # Django project root configuration
│   │   ├── figma_adapter.py     # Allauth Figma adapter monkey-patch
│   │   ├── settings.py          # Primary Django settings, JWT config, CORS, databases
│   │   ├── urls.py              # Global URL dispatcher routing /api/, /accounts/, /admin/, and SPA catch-all
│   │   ├── views.py             # Single Page Application (SPA) FileResponse fallback
│   │   └── wsgi.py              # WSGI entrypoint adapted for Vercel Serverless
│   ├── templates/               # Custom Django error/admin HTML templates
│   ├── .env.example             # Template for backend environment variables
│   └── requirements.txt         # Pinned Python package dependencies
├── frontend/
│   ├── src/
│   │   ├── assets/              # Static SVG and imagery assets
│   │   ├── components/
│   │   │   ├── figma/           # Figma project import and frame selector modals
│   │   │   ├── profile/         # Profile tabs, ProjectCard, and modals (Add/Edit Project)
│   │   │   │   ├── forms/       # Sub-forms: NameChange, PasswordChange, GitHubForm, ManualForm
│   │   │   │   └── settings/    # Settings sections (Connectors, Account, Privacy, DangerZone)
│   │   │   ├── projects/        # Project filters and repository picker
│   │   │   ├── shared/          # Reusable UI: CardPreview, AvatarUpload, ShareButton, Modal
│   │   │   ├── ui/              # Banner alerts (ErrorBanner, SuccessBanner)
│   │   │   ├── Footer.jsx       # App footer
│   │   │   └── Navbar.jsx       # App top navigation bar with auth awareness
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # React Context managing user session, profile, and login state
│   │   ├── hooks/               # Custom React hooks (useDebounce, useFormState)
│   │   ├── pages/               # Route pages: Home, Login, Brothers, Projects, Detail, Profile, OAuth, Legal
│   │   ├── services/
│   │   │   └── api.js           # Axios instance with JWT request/response interceptors & auto-refresh
│   │   ├── utils/               # Helpers: badges map, URL validators
│   │   ├── App.jsx              # React router configuration and layout wrappers
│   │   ├── index.css            # Tailwind CSS v4 design system, font variables, and glassmorphic styles
│   │   └── main.jsx             # React DOM root entry point
│   ├── .env.example             # Frontend environment template
│   ├── eslint.config.js         # ESLint configuration
│   ├── package.json             # Frontend dependencies and Vite scripts
│   └── vite.config.js           # Vite build configuration with Tailwind plugin
├── .gitignore                   # Ignore rules for virtualenvs, node_modules, .env, and .neon
├── package.json                 # Root script delegating build to frontend
├── vercel.json                  # Multi-build deployment routing for Vercel
├── README.md                    # Project overview and setup instructions
├── SECURITY.md                  # Security policies and vulnerability reporting protocol
├── CONTRIBUTING.md              # Guidelines for code contributions
└── LICENSE                      # MIT Open Source License
```

### 3.2 Entry Points & Run Commands
- **Frontend Entry Point:** [frontend/src/main.jsx](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/frontend/src/main.jsx)
- **Backend Entry Point:** [backend/core/wsgi.py](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/backend/core/wsgi.py) & [backend/manage.py](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/backend/manage.py)
- **Local Development Setup:**
  ```bash
  # 1. Backend Setup
  cd backend
  python -m venv venv
  # Windows: venv\Scripts\activate | Unix: source venv/bin/activate
  pip install -r requirements.txt
  cp .env.example .env
  python manage.py migrate
  python manage.py createsuperuser
  python manage.py runserver  # Runs on http://localhost:8000
  
  # 2. Frontend Setup
  cd ../frontend
  npm install
  cp .env.example .env
  npm run dev                 # Runs on http://localhost:5173
  ```
- **Build & Quality Scripts:**
  - Frontend Dev: `npm run dev` (in `/frontend`)
  - Frontend Build: `npm run build` (in `/frontend`)
  - Frontend Lint: `npm run lint` (in `/frontend`)
  - Backend Tests: `python manage.py test` (in `/backend`)

---

## 4. ARCHITECTURE & APPLICATION FLOW

### 4.1 System Topology
```
[ Browser / Client (React 19 SPA) ]
        │
        ├─── API Requests with Bearer JWT ───► [ Django REST Framework (/api/...) ]
        │                                             │
        ├─── OAuth Redirects ─────────────────► [ Django Allauth (/accounts/...) ]
        │                                             │
        │                                             ▼
        │                                  [ Database (Neon Postgres / SQLite) ]
        │                                  [ Media Storage (Cloudinary) ]
        │                                  [ External APIs: GitHub, Figma, Microlink ]
        ▼
[ Vercel Static Hosting ] ◄── Built SPA Assets (`frontend/dist`)
```

### 4.2 Routing Structure

#### Frontend Routes ([frontend/src/App.jsx](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/frontend/src/App.jsx))
| URL Path | Component | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | Public | Landing page showcasing community pillars, stats, and CTA |
| `/login` | `LoginPage` | Public | Username/password login form and OAuth provider buttons |
| `/oauth/callback` | `OAuthCallback` | Public | Completes session-to-JWT token exchange after OAuth flow |
| `/access-denied` | `AccessDeniedPage` | Public | Error landing screen when unauthorized email attempts login |
| `/brothers` | `BrothersPage` | Public | Paginated, searchable directory of community members |
| `/projects` | `ProjectsPage` | Public | Paginated, filterable directory of member projects |
| `/project/:projectId`| `ProjectDetailPage`| Public | In-depth project view with iframe preview, tech tags, and links |
| `/profile/:username` | `ProfilePage` | Public / Owner | Member portfolio page; enables project CRUD & settings for owner |
| `/profile/edit` | `ProfileEditRedirect`| Authenticated| Auto-redirects logged-in user to `/profile/{own_username}` |
| `/privacy` | `PrivacyPage` | Public | Legal privacy notice |
| `/terms` | `TermsPage` | Public | Terms of service |
| `*` | `NotFoundPage` | Public | Custom 404 handler |

#### Backend API Endpoints ([backend/api/urls.py](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/backend/api/urls.py))
- **Authentication (`dj_rest_auth` & SimpleJWT):**
  - `POST /api/auth/login/`: Username/password login returning JWT tokens.
  - `POST /api/auth/logout/`: Invalidates user session.
  - `POST /api/auth/token/refresh/`: Refreshes expired access tokens via refresh token.
  - `GET /api/auth/user/`: Retrieves currently logged-in user details (`CustomUserDetailsSerializer`).
  - `POST /api/auth/oauth/token/`: Exchanges Django OAuth session cookie for JWT access + refresh tokens.
  - `POST /api/auth/password/set/`: Allows OAuth users without a password to create one.
- **Profiles (`ProfileViewSet`):**
  - `GET /api/profiles/`: Paginated list of member profiles (uses `ProfileListSerializer`).
  - `GET /api/profiles/{slug}/`: Member profile detail (public or owner view).
  - `PUT /api/profiles/{slug}/`: Updates user profile (owner only).
  - `GET /api/profiles/me/`: Returns current logged-in user's full profile.
- **Projects (`ProjectViewSet`):**
  - `GET /api/projects/`: Paginated project list (supports filtering by `project_type`, `technologies`, `search`).
  - `POST /api/projects/`: Creates a project (authenticated user becomes `owner`).
  - `GET /api/projects/{id}/`: Project detail.
  - `PUT / PATCH /api/projects/{id}/`: Updates project (owner only).
  - `DELETE /api/projects/{id}/`: Deletes project (owner only).
  - `GET /api/projects/my_projects/`: Lists all projects for the logged-in user (including private).
  - `GET /api/projects/by_username/?username={name}`: Lists projects belonging to a specific username.
- **OAuth Connectors:**
  - `GET /api/github/status/` & `POST /api/github/disconnect/`: Inspects or removes linked GitHub account.
  - `POST /api/github/connect/`: Generates internal redirect URL to initiate GitHub account linking.
  - `GET /api/github/repos/`: Returns authenticated user's public repositories from GitHub.
  - `GET /api/google/status/`, `POST /api/google/connect/`, `POST /api/google/disconnect/`: Manages Google connection.
- **Figma Integration:**
  - `POST /api/figma/connect/`: Generates authorization URL for Figma OAuth.
  - `GET /api/figma/callback/`: Handles OAuth code exchange and token storage.
  - `GET /api/figma/status/` & `POST /api/figma/disconnect/`: Connection status and disconnect handler.
  - `GET /api/figma/files/`: Lists recent files from user's Figma account.
  - `GET /api/figma/files/detail/?file_key={key}`: Fetches frame structure and metadata.
  - `POST /api/figma/files/validate/`: Validates a Figma URL or file key.
  - `POST /api/figma/files/export-image/`: Generates a rendered thumbnail image for a specific node/frame.
  - `POST /api/figma/files/import/`: Imports a Figma file into user's `FigmaFile` table or project list.
  - `GET /api/figma/imported/`: Retrieves all imported Figma files.
  - `DELETE /api/figma/imported/{id}/`: Deletes an imported Figma file.
  - `POST /api/figma/imported/{id}/toggle/`: Toggles public visibility of an imported Figma file.
- **Previews & Proxies (SSRF-Protected):**
  - `POST /api/preview/og-image/`: Scrapes OpenGraph tags (`og:image`, `og:title`) from a destination URL.
  - `GET /api/preview/iframe/?url={url}`: Proxies HTTPS websites to bypass `X-Frame-Options` header limits.
  - `GET /api/preview/check/?url={url}`: Verifies website reachability and status code.
  - `GET /api/preview/screenshot/?url={url}`: Requests automated website screenshot via Microlink API.
- **Asset Uploads (Cloudinary):**
  - `POST /api/upload/avatar/`: Validates and uploads profile avatar to Cloudinary.
  - `POST /api/upload/thumbnail/`: Validates and uploads project thumbnail image to Cloudinary.

### 4.3 State Management & Authentication Flow
- **Global Client State:** Managed via React Context in [frontend/src/context/AuthContext.jsx](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/frontend/src/context/AuthContext.jsx), holding `user`, `profile`, `loading`, and dispatch functions (`login`, `logout`, `updateProfile`, `handleOAuthCallback`).
- **Axios Token Management:** [frontend/src/services/api.js](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/frontend/src/services/api.js) automatically injects `Authorization: Bearer <access_token>` into outgoing requests. When an API call returns `401 Unauthorized`, an Axios response interceptor uses a singleton promise queue (`refreshPromise`) to request a new access token via `/api/auth/token/refresh/` using the stored `refresh_token`.
- **Hybrid OAuth & JWT Flow:**
  1. User clicks social login (e.g. `/accounts/google/login/`).
  2. Django Allauth executes standard OAuth redirect flow.
  3. `AuthorizedEmailAdapter.pre_social_login` validates the user's email against `AuthorizedEmail`. If not authorized, user is redirected to `/access-denied`.
  4. If authorized, Allauth creates the `User` and `SocialAccount`, sets a session cookie, and `signals.py` auto-provisions a `Profile`.
  5. User is redirected to `/oauth/callback` on the frontend.
  6. Frontend calls `/api/auth/oauth/token/` (authenticated by the Django session cookie).
  7. Backend issues SimpleJWT access + refresh tokens and returns them to the frontend.
  8. Frontend stores tokens in `localStorage` and transitions session state.

---

## 5. DATA MODEL & SCHEMAS

### 5.1 Entity-Relationship Overview
```mermaid
erDiagram
    User ||--o| Profile : "has one"
    User ||--o{ Project : "owns many"
    User ||--o| FigmaToken : "has one"
    User ||--o{ FigmaFile : "owns many"
    AuthorizedEmail {
        string email PK
        text notes
        datetime created_at
    }
    User {
        int id PK
        string username
        string email
        string first_name
        string last_name
        string password
    }
    Profile {
        int id PK
        int user_id FK
        string slug
        string display_name
        text bio
        string role
        string skills
        string avatar
        string github_url
        boolean github_public
        string portfolio_url
        boolean portfolio_public
        string twitter_url
        boolean twitter_public
        string linkedin_url
        boolean linkedin_public
        string whatsapp_number
        boolean whatsapp_public
        string contact_email
        boolean contact_email_public
        string location
        boolean location_public
        boolean is_public
        boolean show_projects
        string theme
        boolean notifications_enabled
    }
    Project {
        int id PK
        int owner_id FK
        string source
        string project_type
        string title
        text description
        string repo_name
        string repo_url
        int repo_id
        string demo_url
        string og_image_url
        string technologies
        boolean is_public
        datetime created_at
        datetime updated_at
    }
    FigmaToken {
        int id PK
        int user_id FK
        text access_token
        text refresh_token
        string token_type
        int expires_in
        string figma_user_id
        string figma_email
        string figma_handle
        string figma_avatar_url
    }
    FigmaFile {
        int id PK
        int owner_id FK
        string file_key
        string file_name
        string thumbnail_url
        string figma_url
        int pages_count
        int components_count
        string team_name
        string project_name
        boolean is_public
    }
```

### 5.2 Model Field Breakdown ([backend/api/models.py](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/backend/api/models.py))

#### 1. `Profile`
- `user`: OneToOneField to `User`, `on_delete=models.CASCADE`, `related_name='profile'`.
- `slug`: Unique SlugField auto-populated from `username` (with duplicate increment fallback `username-1`, `username-2`).
- `display_name`: CharField (max 100, optional).
- `bio`: TextField (max 500 chars).
- `role`: CharField (max 100, e.g. "Full Stack Developer", "Product Designer").
- `skills`: CharField (max 500, comma-delimited strings, validated to max 20 skills).
- `avatar`: URLField (Cloudinary URL or OAuth avatar).
- **Social & Contact Links + Visibility Flags:**
  - `github_url` & `github_public` (default True)
  - `portfolio_url` & `portfolio_public` (default True)
  - `twitter_url` & `twitter_public` (default True)
  - `linkedin_url` & `linkedin_public` (default True)
  - `whatsapp_number` & `whatsapp_public` (default False)
  - `contact_email` & `contact_email_public` (default True)
  - `location` & `location_public` (default True)
- `is_public`: BooleanField (default True; hides profile from visitors if False).
- `show_projects`: BooleanField (default True; hides projects section if False).
- `theme`: CharField (choices: `light`, `dark`, default `light`).
- `notifications_enabled`: BooleanField (default True).
- `created_at` / `updated_at`: DateTimeFields.

#### 2. `Project`
- `owner`: ForeignKey to `User`, `on_delete=models.CASCADE`, `related_name='projects'`.
- `source`: CharField (`github`, `figma`, or `manual`, default `manual`).
- `project_type`: CharField (`github`, `figma`, `web`, `mobile`, `api`, `cli`, `design`, `docs`, `other`).
- `title`: CharField (max 200, auto-formatted from repo name if omitted).
- `description`: TextField (validated to max 1000 chars).
- `repo_name`: CharField (max 200, optional).
- `repo_url`: URLField (must use HTTPS).
- `repo_id`: IntegerField (GitHub repository ID, optional).
- `demo_url`: URLField (must use HTTPS).
- `og_image_url`: CharField (max 500, storing image URL or Figma thumbnail render).
- `technologies`: CharField (max 500, comma-delimited tags, max 30 items).
- `is_public`: BooleanField (default True, indexed).
- `created_at` / `updated_at`: DateTimeFields (created_at is indexed).

#### 3. `FigmaToken`
- `user`: OneToOneField to `User`, `related_name='figma_token'`.
- `access_token` / `refresh_token`: Stored as encrypted text via Fernet symmetric encryption (`cryptography.fernet.Fernet` keyed off `SECRET_KEY`).
- `token_type`, `expires_in`, `figma_user_id`, `figma_email`, `figma_handle`, `figma_avatar_url`.

#### 4. `FigmaFile`
- `owner`: ForeignKey to `User`, `related_name='figma_files'`.
- `file_key`: CharField (Figma file ID).
- `file_name`: CharField (max 300).
- `thumbnail_url`: URLField (Figma or Cloudinary rendered preview).
- `figma_url`: URLField direct link to Figma workspace.
- `pages_count`, `components_count`, `team_name`, `project_name`.
- `is_public`: BooleanField (default True).
- Constraint: `UniqueConstraint(fields=['owner', 'file_key'], name='unique_owner_file_key')`.

#### 5. `AuthorizedEmail`
- `email`: EmailField (unique, case-insensitive match on login).
- `notes`: TextField (context for why this member was invited).
- `created_at`: DateTimeField.

---

## 6. KEY FEATURES & STEP-BY-STEP DATA FLOWS

### 6.1 Invite-Only Authentication & Whitelist Enforcement
1. **Trigger:** User visits `/login` and initiates Google, GitHub, or Figma OAuth.
2. **Execution:** Request routes to Django Allauth (`/accounts/<provider>/login/`).
3. **Guard (`AuthorizedEmailAdapter.pre_social_login`):**
   - Extracts email from OAuth claims (`sociallogin.user.email`).
   - Executes `AuthorizedEmail.objects.filter(email__iexact=email).exists()`.
   - If false: Raises `ImmediateHttpResponse` redirecting to `/access-denied?email=<encoded>`.
4. **Provisioning (`signals.py`):**
   - On first successful sign-in, catches `post_save` on `SocialAccount`.
   - Sets user name and email.
   - Executes `Profile.objects.get_or_create(user=user)`.
   - Automatically synchronizes external avatar and GitHub username.
5. **Token Issuance:** User arrives on `/oauth/callback`, calls `POST /api/auth/oauth/token/`, and receives SimpleJWT bearer tokens.

### 6.2 Project Ingestion & Showcase
Members can add projects via three distinct mechanisms in `AddProjectModal.jsx`:
1. **GitHub Sync (`GitHubForm.jsx` & `GitHubReposView`):**
   - Frontend calls `GET /api/github/repos/`.
   - Backend queries `https://api.github.com/user/repos` using the user's stored OAuth token.
   - User selects a repository: repo name, description, HTTPS URL, and detected language auto-fill the project form.
   - Backend triggers `fetch_og_image` to scrape the repository or demo URL's OpenGraph image.
2. **Figma Import (`FigmaProjectForm.jsx` & `figma_views.py`):**
   - User provides a Figma URL or picks from their linked Figma files.
   - Backend validates the key (`FigmaFileValidateView`), inspects the file tree (`FigmaFileDetailView`), and calls Figma's `/v1/images/:key` to export the chosen frame as a high-resolution PNG thumbnail.
   - Project is saved with `source='figma'` and `project_type='design'`.
3. **Manual Entry (`ManualForm.jsx`):**
   - User inputs title, project type, demo URL, code repo URL, and tech stack tags.
   - Thumbnail can be custom uploaded via `ThumbnailUploadView` (saving to Cloudinary) or generated via OpenGraph scraping / Microlink screenshot.

### 6.3 Secure Web Previews (SSRF & X-Frame-Options Bypass)
1. In `ProjectDetailPage.jsx` and `CardPreview.jsx`, user requests to preview a project demo.
2. **Backend Guard (`is_safe_url` in `views.py`):**
   - Validates that the scheme is `https://`.
   - Resolves domain hostname to IP address via `socket.getaddrinfo`.
   - Validates that the resolved IP does NOT belong to private ranges (`10.*`, `172.16-31.*`, `192.168.*`, `127.*`, `0.*`, `::1`).
3. **Execution Options:**
   - **OpenGraph Scrape (`fetch_og_image`):** BeautifulSoup parses `meta[property="og:image"]` and `meta[property="og:title"]`.
   - **Iframe Proxy (`iframe_proxy`):** Streams upstream HTTPS content, stripping restrictive headers like `X-Frame-Options` and `Content-Security-Policy` to permit inline sandbox rendering (limited to 5MB payload).
   - **Microlink Screenshot (`screenshot_preview`):** Queries `api.microlink.io/?screenshot=true&url=...` to generate a headless browser screenshot when embedding is blocked.

### 6.4 Privacy Controls & Profile Representation
1. In `SettingsTab.jsx` (`PrivacySection.jsx` and `SocialLinksSection.jsx`), user toggles visibility booleans (`github_public`, `whatsapp_public`, `contact_email_public`, `location_public`, `is_public`).
2. When visitors request `GET /api/profiles/:slug/` or `/api/profiles/`:
   - `ProfileViewSet.get_serializer_class()` determines user identity.
   - If unauthenticated or requestor is not the profile owner, `ProfilePublicSerializer` is used.
   - `ProfilePublicSerializer.to_representation()` dynamically executes `data.pop(...)` on every field flagged as non-public before serialization.

---

## 7. CONVENTIONS & CODING PATTERNS

- **Code Style & Linting:**
  - Frontend: ESLint 10 with `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`. Flat config in `eslint.config.js`.
  - Backend: PEP 8 Python standards with strict model docstrings and logging (`logging.getLogger(__name__)`).
- **DRF Serializer Architecture:**
  - Split between full serializers (`ProfileSerializer`, `ProjectSerializer`), public-safe serializers (`ProfilePublicSerializer`, `UserPublicSerializer`), and lightweight list serializers (`ProfileListSerializer`, `ProjectListSerializer`) to optimize payload size and avoid N+1 queries.
- **Query Optimization:**
  - All ViewSets strictly enforce `select_related('user' / 'owner')` and `prefetch_related('user__socialaccount_set')` on querysets to eliminate database query waterfalls.
- **Frontend Component Organization:**
  - Atomic form separation: Monolithic modals were split into dedicated modular sub-components (`components/profile/forms/`, `components/profile/settings/`).
  - Hooks: Custom state hook `useFormState.js` handles form object bindings, change dispatching, and field-level validation; `useDebounce.js` handles search throttling.
- **Styling Architecture:**
  - Tailwind CSS v4 using CSS variable theme declaration `@theme` in `frontend/src/index.css`.
  - Custom brand design tokens: `--color-brand-50` through `--color-brand-950` (Indigo-Violet palette), and `--color-surface-600` through `--color-surface-900` (Dark surface shades).
  - Typography: Display font is `Outfit`, body text is `Inter`.
  - Glassmorphic design pattern: Reusable utility classes `.glass` and `.glass-strong` combining `backdrop-filter: blur(...)` with subtle semi-transparent borders.

---

## 8. ENVIRONMENT & DEPLOYMENT

### 8.1 Environment Variables Reference

#### Backend Variables (`backend/.env`)
| Variable Name | Required | Description |
| :--- | :--- | :--- |
| `DJANGO_SECRET_KEY` | **Yes (Prod)** | Cryptographic secret key for session signing, JWT, and Fernet encryption |
| `DJANGO_DEBUG` | No | Enables debug mode (`True`/`False`; defaults to `False`) |
| `DJANGO_ALLOWED_HOSTS` | Yes | Comma-delimited list of valid hostnames (e.g. `localhost,127.0.0.1,brethrenhq.xyz`) |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgresql://user:pass@host/db?sslmode=require`) |
| `POSTGRES_URL` / `PGHOST` | No | Fallback connection string or individual Postgres connection parameters |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud account name for image storage |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `CORS_ALLOWED_ORIGINS` | Yes | Comma-separated list of allowed frontend client origins |
| `CSRF_TRUSTED_ORIGINS` | Yes | Comma-separated list of origins trusted for CSRF validation |
| `FRONTEND_URL` | Yes | Root URL of frontend client (used for OAuth redirects; default `https://brethrenhq.xyz`) |
| `GITHUB_CLIENT_ID` | Yes | GitHub OAuth Application Client ID |
| `GITHUB_CLIENT_SECRET` | Yes | GitHub OAuth Application Client Secret |
| `GOOGLE_CLIENT_ID` | Yes | Google Cloud OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Yes | Google Cloud OAuth Client Secret |
| `FIGMA_CLIENT_ID` | Yes | Figma OAuth App Client ID |
| `FIGMA_CLIENT_SECRET` | Yes | Figma OAuth App Client Secret |
| `FIGMA_REDIRECT_URI` | Yes | Registered OAuth callback URL for Figma (e.g. `https://brethrenhq.xyz/api/figma/callback/`) |
| `DJANGO_SECURE_SSL_REDIRECT` | No | Redirect all HTTP traffic to HTTPS in production (`True`/`False`) |
| `DJANGO_SESSION_COOKIE_SECURE`| No | Restricts session cookie transmission to HTTPS (`True`/`False`) |
| `DJANGO_CSRF_COOKIE_SECURE` | No | Restricts CSRF cookie transmission to HTTPS (`True`/`False`) |
| `DJANGO_HSTS_SECONDS` | No | HTTP Strict Transport Security duration (e.g. `31536000`) |
| `JWT_VERIFYING_KEY` | No | Optional public key if RS256 token signing is enabled |
| `SITE_DOMAIN` | No | Domain name registered in Django Sites framework |
| `DJANGO_LOG_LEVEL` | No | Logging verbosity level (`INFO`, `DEBUG`, `WARNING`, `ERROR`) |

#### Frontend Variables (`frontend/.env`)
| Variable Name | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Yes | Root URL of the Django backend API (e.g. `http://localhost:8000` or `https://brethrenhq.xyz`) |
| `VITE_APP_DOMAIN` | No | Public domain name displayed in legal/terms text (default `brethrenhq.xyz`) |

### 8.2 Deployment & Hosting Configuration
- **Platform:** Vercel
- **Build & Route Specification ([vercel.json](file:///c:/Users/akwev/OneDrive/Documents/Brethren%20HQ/vercel.json)):**
  - **Python Serverless Function:** Built from `backend/core/wsgi.py` using `@vercel/python` (memory limit `15mb`).
  - **Static Build:** Built from root `package.json` (triggering `cd frontend && npm install && npm run build`) into `frontend/dist`.
  - **Routing Rules:**
    - `/api/(.*)` &rarr; `backend/core/wsgi.py`
    - `/accounts/(.*)` &rarr; `backend/core/wsgi.py`
    - `/admin/(.*)` &rarr; `backend/core/wsgi.py`
    - Static filesystem fallback &rarr; `/index.html` (React Router SPA).

---

## 9. CURRENT STATE, GAPS & TECH DEBT

### 9.1 Completed Features
- Full JWT authentication with Axios auto-refresh interceptor and sliding sessions.
- Multi-provider OAuth login (GitHub, Google, Figma) with strict email whitelist access control.
- Auto-syncing of OAuth profile data (avatars, GitHub usernames, display names) via Django signals.
- Granular privacy toggles for contact information, individual social links, and whole profiles.
- Multi-source project management: Manual entry, GitHub repository import, and Figma frame import.
- Cloudinary media pipeline for avatar crops and project thumbnails.
- SSRF-hardened OpenGraph scraper and iframe web proxy.
- Member and project search with server-side debounce and pagination.

### 9.2 Partially Built & Stubbed Features
- **Account Deletion:** UI button exists in `DangerZoneSection.jsx`, but clicking it displays an alert `"Account deletion is not yet available. Please contact an admin."` Backend endpoint for user self-deletion does not exist.
- **Logout All Devices:** In `SettingsTab.jsx`, `handleLogoutAll` currently only logs out the local browser session; it does not blacklist refresh tokens on the server for other sessions.
- **Apple Connector:** In `ConnectorsSection.jsx`, an Apple ID connector card is hardcoded as unlinked with no backend integration.

### 9.3 Tech Debt & Cleanup Needed
1. **Orphaned Embedded Project:** An entire nested Git repository (`frontend/src/components/profile/emberskysys/ember_sky/`) is sitting inside the frontend tree. Although gitignored, it adds significant file bloat and should be physically purged.
2. **Missing Test Suite:** `backend/api/tests.py` contains 0 tests; frontend has no Vitest/Jest test harness.
3. **CI/CD Pipeline:** `.github/` contains only `dependabot.yml`. There are no automated GitHub Actions for running linters, build checks, or test runners on pull requests.

---

## 10. SUGGESTED NEXT STEPS (PRIORITIZED)

1. **Delete Nested `emberskysys` Directory:**
   - Remove `frontend/src/components/profile/emberskysys/` to clean the repository tree and prevent accidental cross-contamination.
2. **Implement Automated Backend & Frontend Tests:**
   - Add DRF API tests covering `AuthorizedEmail` rejection, project CRUD permissions, token encryption/decryption, and SSRF URL validation.
   - Configure Vitest + React Testing Library for frontend component tests (especially `AuthContext` and form validation).
3. **Set Up GitHub Actions CI Pipeline:**
   - Create `.github/workflows/ci.yml` running `npm run lint`, `npm run build`, and `python manage.py test` on all pull requests.
4. **Complete Account Lifecycle Endpoints:**
   - Implement `DELETE /api/auth/account/` allowing members to delete their own account and cascade-delete their profile, projects, and Cloudinary assets.
   - Implement true multi-device session invalidation by utilizing `rest_framework_simplejwt.token_blacklist` to blacklist all outstanding tokens for the user upon "Logout All Devices".
5. **Add Admin Whitelist Management Interface:**
   - While administrators can use Django Admin (`/admin/api/authorizedemail/`), an in-app administrative modal would streamline inviting new Brothers.

---

## 11. HOW TO WORK WITH THIS CODEBASE

- **Figma Token Encryption:** Figma tokens are encrypted using Fernet symmetric encryption in `models.py` before hitting the database. Never bypass `FigmaToken.get_access_token()` to access raw credentials.
- **Monkey-Patched Figma Adapter:** In `backend/api/apps.py`, note that `core.figma_adapter` is imported during Django's `ready()` hook. It monkey-patches Allauth’s internal Figma OAuth views to handle non-standard token exchange. Do not remove this import.
- **URL Route Ordering in `core/urls.py`:**
  - Notice that `/accounts/` must precede `/api/` to avoid DRF catch-all conflicts.
  - The SPA fallback regex `re_path(r'^(?!api/|accounts/|admin/).*$', ...)` must remain at the very end of `urlpatterns` so that Django admin and OAuth callbacks are never swallowed by index.html.
- **Frontend Route Specificity in `App.jsx`:**
  - `/profile/edit` MUST be declared before `/profile/:username`; otherwise React Router will interpret the string `"edit"` as a username parameter.
- **Database Switching:**
  - `settings.py` automatically falls back to SQLite (`db.sqlite3`) if `DATABASE_URL` is missing or if `psycopg2` cannot connect, facilitating quick local development without needing a running Postgres instance.
- **Version Control Safety:**
  - Never remove the `*.env*` and `*.neon*` rules from `.gitignore`. All local secrets must reside only in untracked `.env` files.
