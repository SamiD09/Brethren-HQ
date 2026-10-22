# Cookie and Local Storage Audit (COOKIES_AUDIT.md)

**Audit Date:** October 2026  
**Auditor:** Full-Stack & Compliance Engineering  
**Application:** BrethrenHQ (`brethrenhq.xyz` / Next.js 16 Rebuild)  
**Methodology:** Automated inspection of cookies, `localStorage`, `sessionStorage`, and `IndexedDB` across all public, static, and authenticated views using Playwright Chromium network and storage collectors against the production build.

---

## 1. Inventory of Storage & Cookies

| Key / Cookie Name | Storage Type | 1st or 3rd Party | Domain / Origin | Purpose | Duration / Lifetime | Strictly Necessary? | Classification & Legal Exemption |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `better-auth.session_token` (or `__Secure-better-auth.session_token`) | HTTP Cookie (`HttpOnly`, `Secure`, `SameSite=Lax`) | 1st Party | `brethrenhq.xyz` (or `localhost`) | Maintains authenticated member session across requests and protects member actions. | 7 days (rolling on activity) | **Yes** | **Strictly Necessary:** User authentication exemption under ePrivacy Directive Art. 5(3). |
| `better-auth.state` | HTTP Cookie (`HttpOnly`, `Secure`, `SameSite=Lax`) | 1st Party | `brethrenhq.xyz` (or `localhost`) | Cryptographic state and CSRF protection during OAuth 2.0 authentication flows (GitHub, Google, Figma). | 10 minutes (transient) | **Yes** | **Strictly Necessary:** Security and fraud prevention exemption under ePrivacy Directive. |
| `theme` | `localStorage` | 1st Party | Browser client storage | Remembers member interface theme preference (`light`, `dark`, or `system`) to prevent layout flash on subsequent page loads. | Persistent until browser cache cleared | **Yes (User-Initiated)** | **Functional / User-Initiated:** Explicitly requested by user interaction with theme toggle. |

---

## 2. Third-Party Integrations & Embedded Content

### 2.1 Figma Interactive Previews
- **Risk:** Embedded Figma frames (`https://www.figma.com/embed`) load third-party scripts that may attempt to set cookies or track viewer activity.
- **Remediation Implemented:** Replaced auto-loading iframes with **Click-to-Load** previews. Before loading, a clear privacy disclosure is presented: *"This loads a page from another site, which may set its own cookies"*, with a *"Load preview"* button and an *"Open in new tab"* link. No communication with Figma servers occurs until the visitor explicitly clicks *"Load preview"*.

### 2.2 Live Project Demo Previews
- **Risk:** External member demo links (e.g. personal websites, staging servers) could inject arbitrary trackers or third-party cookies if rendered in unconditional iframes.
- **Remediation Implemented:** Automated embeddability checks inspect `X-Frame-Options` and `Content-Security-Policy: frame-ancestors`. All embeds require explicit user interaction via click-to-load and are sandboxed (`sandbox="allow-scripts allow-same-origin"`).

### 2.3 Cloudinary (`res.cloudinary.com`)
- **Status:** Cloudinary is used solely for serving uploaded avatar images and cached project thumbnail screenshots.
- **Storage Check:** Standard asset requests (`<img src="https://res.cloudinary.com/...">`) do not set tracking cookies or write to local storage. No client-side Cloudinary upload widgets or JavaScript SDKs are executed in visitors' browsers.

### 2.4 Google Fonts (`next/font`)
- **Status:** Fonts (`Newsreader`, `Instrument Sans`, `JetBrains Mono`) are downloaded and inlined at build time by Next.js.
- **Storage Check:** Zero runtime requests are dispatched to `fonts.googleapis.com` or `fonts.gstatic.com`. No Google cookies or IP transmissions occur during font rendering.

### 2.5 Analytics & Speed Insights
- **Status:** No marketing tracking pixels, Google Analytics, Facebook pixels, or invasive surveillance scripts are present.
- **Vercel Web Analytics / Speed Insights:** Cookieless by design per official Vercel documentation. They use cryptographic daily rolling salts and hashed IP data without setting cookies or writing persistent storage.

---

## 3. Regulatory Assessment & Decision on Consent Banners

Under the **EU ePrivacy Directive (Directive 2002/58/EC as amended by Directive 2009/136/EC)** and **GDPR (Regulation (EU) 2016/679)**:
- Storage and access strictly necessary to provide an information society service explicitly requested by the subscriber or user is **exempt** from the requirement for prior consent (Art. 5(3)).
- The session token is strictly necessary to authenticate members upon sign-in.
- The OAuth state token is strictly necessary to secure the sign-in transaction against cross-site request forgery.
- The `theme` key in `localStorage` is an explicit, user-initiated functional preference.
- All third-party embeds (Figma and live demos) require affirmative user click-to-load action before any third-party request is initiated.

### Decision
Because BrethrenHQ sets **zero** non-essential cookies, **zero** advertising beacons, and **zero** third-party trackers, a cookie consent banner is **legally unnecessary and intentionally omitted**. 

To provide complete transparency, BrethrenHQ maintains:
1. A permanent **"Cookies and storage"** page (`/cookies`) explaining every storage item, purpose, and duration.
2. A prominent footer link to `/cookies` on every page.
3. Plain-spoken disclosure on the sign-in screen informing members that authentication keeps them signed in for 7 days.
