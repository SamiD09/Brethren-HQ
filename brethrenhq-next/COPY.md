# Copy Audit & String Mapping (COPY.md)

This document tracks the complete transition from the old AI-generated / startup-hype copy to the new workshop voice.

---

## Banned Patterns & Replacement Policy
- **Banned Words:** seamless, elevate, unlock, empower, revolutionize, cutting-edge, next-level, supercharge, leverage, streamline, robust, comprehensive, holistic, delve, journey, tapestry, vibrant, landscape, ecosystem.
- **Banned Clichés:** "in today's fast-paced world", "whether you're X or Y", "not just X, but Y", "Welcome to...", "Discover...", "Showcase your...", "Join the community of...".
- **Stylistic Rules:** No exclamation marks, no emoji in UI, sentence-case headings, specific active verbs, honest empty states.

---

## 1. Landing Page (`/`)

| Location / Component | Old Copy (Vite / React) | New Copy (Next.js Rebuild) | Rationale |
| :--- | :--- | :--- | :--- |
| **Hero Badge** | `✨ Welcome to the Brotherhood ✨` / `Welcome back, {user}!` | *(Removed decorative stars)* `A private collective for engineers and designers` | Eliminates AI sparkles; states what the place is. |
| **Hero Headline** | `Where Brothers Unite` | `A private workshop for the builders we trust.` | Concrete, plain-spoken, confident. |
| **Hero Subtitle** | `A brotherhood built on trust, loyalty, and shared purpose. This is more than a group — it's a movement.` | `We build software, design systems, and tools. This is our shared notebook and showcase.` | Removed pretentious "movement" rhetoric; explains exact purpose. |
| **Primary CTA** | `Explore →` | `Browse projects` | Specific, action-oriented. |
| **Secondary CTA** | `Our Values` | `View member directory` | Replaced vague "values" with the actual directory. |
| **Stats Counters** | `50+ Brothers`, `120+ Projects`, `100% Vetted`, `24/7 Brotherhood` | *(Removed fake counters entirely)* Live query: `Recent work from the shop` displaying real project cards | No fabricated stats. Truthful and live. |
| **Values / Pillars** | `Loyalty First`, `Continuous Growth`, `Unbreakable Bond`, `Excellence Always` | `Craft before noise`, `Curated by trust`, `Open within the circle` | Practical, craft-focused principles instead of corporate motivational posters. |

---

## 2. Authentication & Whitelist (`/login`, `/access-denied`)

| Location / Component | Old Copy | New Copy | Rationale |
| :--- | :--- | :--- | :--- |
| **Sign-in Headline** | `Welcome Back to the Brotherhood` | `Sign in to BrethrenHQ` | Clean, direct, sentence-case. |
| **Sign-in Subtitle** | `Sign in to connect with fellow Brothers and explore projects` | `Sign-in is limited to authorized members on the invite whitelist.` | States the prerequisite immediately. |
| **OAuth Buttons** | `Continue with GitHub / Google` (with icons in circles) | `Continue with GitHub`, `Continue with Google`, `Continue with Figma` | Clean, flat, functional. |
| **Access Denied Title**| `Access Denied` | `This email is not on the member list` | Clear and polite; tells the user exactly what happened. |
| **Access Denied Body** | `Your email is not authorized to access BrethrenHQ. Please contact an administrator.` | `BrethrenHQ is a private workshop for vetted engineers and designers. Your email has not been added to our whitelist.` | Courteous and explains the club nature. |
| **Access Denied Action**| `Back to Login` | `Ask an active Brother to add you, or try signing in with a different account.` | Gives actionable next steps without blaming the user. |

---

## 3. Directory of Brothers (`/brothers`)

| Location / Component | Old Copy | New Copy | Rationale |
| :--- | :--- | :--- | :--- |
| **Page Header** | `Meet the Brothers` | `Directory of Brothers` | Professional ledger feel. |
| **Subtitle** | `Discover talented builders, designers, and thinkers in our collective.` | `Active members of the BrethrenHQ collective.` | Plain-spoken, cuts fluff words ("discover"). |
| **Search Input** | `Search brothers by name, skills, role...` | `Search by name, role, or skill...` | Clean sentence-case placeholder. |
| **Empty State** | `No brothers found. Try adjusting your search.` | `No members match that search query.` | Literal, helpful. |

---

## 4. Projects Directory (`/projects`)

| Location / Component | Old Copy | New Copy | Rationale |
| :--- | :--- | :--- | :--- |
| **Page Header** | `Community Projects` | `Projects & Prototypes` | Covers live apps, code libraries, and Figma drafts. |
| **Subtitle** | `Explore cutting-edge creations crafted with passion by the Brethren.` | `Applications, tools, libraries, and design files built by Brothers.` | Removed "cutting-edge creations crafted with passion". |
| **Empty State** | `No projects to show yet. Check back soon!` | `No projects found matching your criteria.` | Factual and concise. |
| **Type Filters** | `All`, `Web`, `Mobile`, `Design`, `API`, `CLI`, `Docs` | `All types`, `Web`, `Mobile`, `Design`, `API`, `CLI`, `Docs` | Clear labels. |

---

## 5. Project Detail View (`/project/[id]`)

| Location / Component | Old Copy | New Copy | Rationale |
| :--- | :--- | :--- | :--- |
| **Back Navigation** | `← Back to Projects` | `Back to projects` | Clean, subtle link. |
| **Embed Restrict Warning**| `Unable to embed live demo due to website security policies.` | `This website restricts embedded previews. Open it directly to explore.` | Explains why the frame is blocked and what to do. |
| **Action Buttons** | `🚀 Launch Demo`, `⭐ View Repo` | `Open live site`, `Repository` | Removed rocket and star emojis; used clear, specific labels. |

---

## 6. Profile & Settings (`/profile/[username]`)

| Location / Component | Old Copy | New Copy | Rationale |
| :--- | :--- | :--- | :--- |
| **Empty Projects** | `No projects yet! Click 'Add Project' to showcase your amazing work.` | `No projects added yet. Add your first project to share your work.` | Removed patronizing hype ("amazing work!"). |
| **Privacy Toggle Note** | `Toggle to hide or show your contact info from strangers.` | `Choose which contact information is visible to visitors who view your public profile.` | Clear, professional privacy description. |
| **Logout All Devices** | `Logout All Sessions` (Alert: "Logged out") | `Sign out of all devices` | Plain language, accompanied by real server-side session invalidation. |
| **Delete Account Alert**| `Account deletion is not yet available. Please contact an admin.` | `Permanently deletes your profile, projects, stored credentials, and uploads. This cannot be undone.` | True self-service account deletion. |
| **Download Data Action** | N/A | `Download my data (JSON)` | Self-service GDPR Art. 20 machine-readable data portability. |

---

## 7. Legal, Compliance & Member Rights Strings

| Location / Page | String Identifier / Copy | Purpose & Rationale |
| :--- | :--- | :--- |
| **Login Session Duration** | `Signing in keeps you signed in on this device for 7 days.` | Plain statement of session duration under ePrivacy guidelines. |
| **Login Terms Notice** | `By continuing you agree to the Terms of Use and Privacy Policy.` | Plain-spoken notice on sign-in establishing agreement. |
| **Click-to-Load Notice** | `This loads a page from another site, which may set its own cookies.` | Privacy disclosure before mounting external frames. |
| **Click-to-Load Button** | `Load preview` / `Open in new tab` | User-initiated consent mechanism for third-party embeds. |
| **In-App Report Link** | `Report` / `Report content` | Member moderation and DMCA notice gateway on projects and profiles. |
| **Terms Re-accept Modal** | `Updated Terms of Use & Privacy Policy (Version 2.0)` | Mandatory re-acceptance gate for active members when terms update. |
| **Privacy Policy (`/privacy`)**| Named processors (Vercel, Neon, Cloudinary, Microlink), retention periods, AES-256-GCM token storage, member rights. | Comprehensive, truthful, plain-spoken privacy policy. |
| **Terms of Use (`/terms`)** | 100% member content ownership, limited license, acceptable use link, plain-language liability disclaimer. | Plain agreement establishing member rights and obligations. |
| **Community Guidelines (`/rules`)** | Prohibited conduct (harassment, malware, copyright infringement, scraping), reporting, violation procedure. | Workshop standards maintaining trust and mutual respect. |
| **Copyright Policy (`/copyright`)** | DMCA notice requirements, designated agent email, counter-notice procedure. | Intellectual property protection and takedown compliance. |
| **Accessibility Statement (`/accessibility`)** | WCAG 2.2 AA target, contrast standards, focus states, motion respect, known gaps. | Inclusive design commitment and feedback channel. |
| **Cookies Policy (`/cookies`)** | Itemized table of cookies and local storage keys, durations, legal exemptions. | Complete transparency explaining why no consent banner is needed. |
| **Security Disclosure (`/security`)** | Safe harbor commitment, in-scope/out-of-scope targets, implemented technical defenses. | Responsible vulnerability reporting framework. |
