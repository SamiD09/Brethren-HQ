# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| Latest  | :white_check_mark: |

Only the latest deployed version at [brethrenhq.xyz](https://brethrenhq.xyz) is actively supported with security updates.

## Reporting a Vulnerability

If you discover a security vulnerability in Brethren HQ, please report it responsibly. **Do not open a public GitHub issue for security vulnerabilities.**

### How to Report

Send an email to **[akwevagbesamuel@gmail.com](mailto:akwevagbesamuel@gmail.com)** with:

- A description of the vulnerability
- Steps to reproduce the issue
- Potential impact
- Any suggested fixes (optional)

### What to Include

- **Type of vulnerability** (e.g., XSS, CSRF, SQL injection, authentication bypass, information disclosure)
- **Affected URL or endpoint** (e.g., `https://brethrenhq.xyz/api/...`)
- **Attack vector** (how it could be exploited)
- **Severity estimate** (Critical / High / Medium / Low)

### Response Timeline

| Action | Timeline |
|--------|----------|
| Acknowledgement | Within 48 hours |
| Initial assessment | Within 1 week |
| Fix or mitigation | Depends on severity |

### Disclosure Policy

- We will confirm receipt of your report within 48 hours
- We will provide an estimated timeline for a fix within 1 week
- We will notify you when the vulnerability has been fixed
- We ask that you do not publicly disclose the vulnerability until we have had a chance to address it

## Scope

The following are in scope:

- The Brethren HQ web application at `brethrenhq.xyz`
- The API at `brethrenhq.xyz/api/`
- Authentication and authorization flows
- OAuth integrations (GitHub, Google, Figma)
- User data handling and privacy

The following are out of scope:

- Third-party services (Vercel, Neon, Figma API, Cloudinary)
- Social engineering attacks
- Denial of service attacks

---

## Technical Security Architecture & Threat Mitigations

The rebuild of BrethrenHQ in `./brethrenhq-next/` implements multiple layers of defense-in-depth:

### 1. SSRF Protection (`src/server/safe-fetch.ts`)
- **DNS IP Pinning:** Resolves target domain to IP addresses before sending HTTP requests, pinning the socket directly to the validated IP to eliminate DNS rebinding (TOCTOU) attacks.
- **Strict CIDR Blocking:** Denies all loopback (`127.0.0.0/8`, `::1`), private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local / cloud metadata (`169.254.0.0/16`, `fe80::/10`), carrier-grade NAT (`100.64.0.0/10`), and unique local IPv6 (`fc00::/7`).
- **Evasion Defense:** Blocks octal, hexadecimal, single-integer, and 0.0.0.0 notations.
- **Resource Limits:** Caps response bodies to 2MB, limits redirects to 3, and sets strict socket timeouts.

### 2. Token AEAD Encryption (`src/server/encryption.ts`)
- **AES-256-GCM:** External OAuth credentials (e.g. Figma access and refresh tokens) are encrypted at rest using AES-256-GCM authenticated encryption.
- **Versioned Header:** Ciphertext is serialized as `enc:v1:<iv>:<tag>:<ciphertext>` to support zero-downtime key rotation.
- **Key Separation:** Encryption keys are derived using SHA-256 from a dedicated `ENCRYPTION_KEY` distinct from web session signing keys.

### 3. Session & Access Control
- **Database-Backed Sessions:** Managed by Better Auth using `HttpOnly`, `Secure`, `SameSite=Lax` cookies. **Zero JWTs or tokens are stored in browser localStorage or sessionStorage.**
- **Invite Whitelist Enforcement:** Case-insensitive email validation against `authorized_email` is executed in authentication hooks. Unauthorized signups are halted before user creation.
- **Multi-Device Revocation:** Member settings provide instant revocation of all active sessions across devices.

### 4. Centralized Privacy Boundary (`src/server/privacy.ts`)
- All database records returning profile or project data must pass through `toPublicProfile()` or `toPublicProject()`.
- Private projects, drafts, WhatsApp numbers, and unshared contact handles never leave the server for unauthenticated or non-owner viewers.

### 5. Elimination of Open HTML Iframe Proxy
- The legacy open HTML proxy that stripped security headers has been permanently removed.
- Third-party project links are tested for `X-Frame-Options` and CSP `frame-ancestors` before rendering sandboxed iframes, falling back to verified screenshots.

## Safe Harbor

We consider security research conducted in accordance with this policy to be:

- Authorized under applicable anti-hacking laws
- Exempt from DMCA restrictions on circumventing technological measures
- Conducted in good faith

We will not take legal action against researchers who follow this policy.
