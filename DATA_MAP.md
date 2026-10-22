# Data Processing Map & Record of Processing Activities (DATA_MAP.md)

**Document Reference:** Article 30 GDPR Record of Processing Activities  
**System:** BrethrenHQ Rebuild (`brethrenhq.xyz`)  
**Last Updated:** October 2026 (Version 2.0)  

This record documents all personal data categories collected, stored, and processed by BrethrenHQ, specifying the storage component, retention lifecycle, lawful basis, access controls, and technical safeguards.

---

## 1. Data Inventory & Mapping Table

| Data Category | Specific Fields | Data Subjects | Purpose of Processing | Lawful Basis | Storage Component & Table | Retention Period | Access Permissions | Security & Encryption Safeguards |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Account Identity** | `id`, `name`, `email`, `emailVerified`, `image`, `role`, `termsVersion`, `termsAcceptedAt` | Registered members | Authentication, account management, invite whitelist verification, governance. | Contract necessity (Terms of Use) & Legitimate interests | Neon Postgres (`user` table) | Duration of membership; deleted on account deletion. | Owner and collective administrators. | Encrypted in transit (TLS 1.3), SSL required database connection. |
| **Session Authentication** | `token`, `userId`, `expiresAt`, `ipAddress`, `userAgent` | Signed-in members | Session authentication, multi-device management, brute-force security defense. | Contract necessity & Security exemption (ePrivacy Art. 5(3)) | Neon Postgres (`session` table) & HttpOnly Cookie | 7 days rolling; revoked immediately on sign-out. | Server-side only; never accessible via client JavaScript. | `HttpOnly`, `Secure`, `SameSite=Lax` cookies; database index. |
| **OAuth Identity Connections** | `providerId`, `accountId`, `accessToken`, `refreshToken`, `idToken`, `scope` | Registered members | Third-party sign-in verification via GitHub and Google. | Contract necessity & Consent | Neon Postgres (`account` table) | Duration of account link; deleted on account deletion. | Server-side authentication adapter only. | Database-level row isolation and TLS in transit. |
| **Figma API Credentials** | `access_token_enc`, `refresh_token_enc`, `key_version`, `token_type`, `expires_at`, `figma_user_id`, `figma_handle` | Members connecting Figma | Importing member Figma files, frames, and prototype metadata into portfolio. | Explicit user consent | Neon Postgres (`figma_connection` table) | Until disconnected in settings or account deleted. | Server-side integration routines only; decrypted in memory on demand. | **AES-256-GCM** authenticated encryption at rest with independent `ENCRYPTION_KEY` and key rotation versioning. |
| **Member Profile Data** | `slug`, `displayName`, `bio`, `roleTitle`, `skills`, `avatarUrl`, `location`, `portfolioUrl`, `socialLinks`, `contactEmail`, `isPublic` | Collective members | Curating member directory, displaying professional skills, enabling peer discovery. | Contract necessity & User consent | Neon Postgres (`profile` table) | Duration of membership; editable anytime; deleted on account deletion. | If `isPublic = true`: public visitors and members. Private fields masked server-side via `toPublicProfile`. | Server-side privacy transform filter (`src/server/privacy.ts`) prevents leakage of unshared fields. |
| **Project Showcase Catalogues** | `title`, `description`, `projectType`, `source`, `repoName`, `repoUrl`, `demoUrl`, `ogImageUrl`, `technologies`, `isPublic` | Project authors | Featuring software applications, libraries, design prototypes, and CLI tools. | Contract necessity | Neon Postgres (`project` table) | Until deleted by author or account closed. | If `isPublic = true`: public directory. Private drafts visible only to author and admins. | Row-level authorization verification in Server Actions and query layer (`toPublicProject`). |
| **Figma Files Metadata** | `fileKey`, `name`, `thumbnailUrl`, `pagesCount`, `componentsCount`, `lastModified` | Figma integrated members | Managing imported Figma files in workspace. | User consent | Neon Postgres (`figma_file` table) | Until unlinked or account deleted. | Owner and collective administrators. | Foreign key cascaded to member account. |
| **Invite Whitelist Registry** | `email`, `notes`, `invitedBy`, `status` ('active', 'pending', 'revoked'), `acceptedAt` | Prospective and active members | Restricting access strictly to authorized collective members. | Legitimate interests (Private club integrity) | Neon Postgres (`authorized_email` table) | Retained for membership lifecycle or until revoked. | Collective administrators only. | Normalized (lowercased/trimmed), database unique constraint, role-gated admin actions. |
| **Security & Compliance Audit Ledger** | `actorId`, `action`, `targetType`, `targetId`, `metadata` (JSON), `createdAt` | Active members & administrators | Maintaining tamper-evident record of administrative changes, reports, invites, and data exports. | Legitimate interests (Fraud prevention & security defense) | Neon Postgres (`audit_log` table) | Retained indefinitely; anonymized (`actorId = null`) on account deletion. | Collective administrators only. | Immutable append-only pattern; foreign key `onDelete: 'set null'`. |
| **Uploaded Media Assets** | Avatars, project preview screenshots | Members cataloguing projects | Visual showcase in directory and social link preview generation. | Contract necessity | Cloudinary CDN storage & Neon Postgres | Until replaced or account deleted. | Public delivery over HTTPS CDN. | Signed server-side uploads; direct public upload disabled; deterministic signed URLs. |
| **Interface Appearance Preference** | `theme` (`'light'`, `'dark'`, `'system'`) | All visitors and members | Remembering light/dark mode preference without layout shift. | User-initiated functional preference | Browser `localStorage` | Persistent until browser cache cleared. | Visitor's local browser only; never transmitted to server. | Purely client-side string; no personal data or identifiers. |

---

## 2. Subprocessor Data Processing Pipeline

```mermaid
flowchart TD
    User["Member / Visitor Browser"] -->|HTTPS / TLS 1.3| Vercel["Vercel Edge & Compute (USA)"]
    Vercel -->|Pooled Connection / SSL Require| Neon["Neon Serverless PostgreSQL (USA / AWS us-east-1)"]
    Vercel -->|Signed Uploads / Asset Delivery| Cloudinary["Cloudinary CDN (USA / Israel)"]
    Vercel -->|Screenshot Previews| Microlink["Microlink Automated Renderer (EU / USA)"]
    User -.->|Click-to-Load Only| Figma["Figma Embed Frame (USA)"]
```

---

## 3. Data Subject Rights & Technical Mechanisms

| Right (GDPR / Regulation) | Technical Implementation in BrethrenHQ | Enforcement Latency |
| :--- | :--- | :--- |
| **Right of Access (Art. 15)** | Self-service &ldquo;Download my data&rdquo; button in Account Settings executing `exportUserDataAction()`. | Instantaneous JSON download. |
| **Right to Rectification (Art. 16)** | Profile editor (`/profile/edit`) and Project editing modals with Zod validation. | Instantaneous database update with revalidation tags. |
| **Right to Erasure (Art. 17)** | Self-service &ldquo;Delete account&rdquo; in Settings executing `deleteAccountAction()` cascading transaction. | Immediate database purge; audit logs anonymized. |
| **Right to Restriction (Art. 18)** | &ldquo;Private profile&rdquo; toggle and project `isPublic: false` toggle immediately hides data from public queries. | Instantaneous via `toPublicProfile` / `toPublicProject`. |
| **Right to Data Portability (Art. 20)**| Structured, machine-readable JSON export excluding passwords and encrypted tokens. | Direct client download. |
| **Right to Object (Art. 21)** | Disconnect connectors (GitHub, Figma), revoke sessions, or leave collective at will. | Immediate token deletion. |
