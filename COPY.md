# BrethrenHQ Voice, Principles & Copy Dictionary (`COPY.md`)

This document defines the editorial voice, tone guidelines, and centralized copy strings for the BrethrenHQ rebuild.

---

## 1. Editorial Voice & Writing Principles

BrethrenHQ is designed as a private workshop, archive, and members' ledger for trusted software engineers and product designers. The voice must reflect the physical reality of a working craft shop:

1. **Plain words & short sentences:** Use direct, unadorned English. Prefer simple Anglo-Saxon words over Latinate tech jargon.
2. **Specific nouns & active verbs:** State who does what to which file or project. Avoid passive generalizations.
3. **Zero marketing hype:** Strictly no exclamation marks, no emoji, no buzzwords ("next-gen", "AI-powered", "revolutionary", "seamless", "disrupt").
4. **Honest, literal error messages:** Never display opaque technical codes or dismissive blanks. Clearly state what happened, why it happened, and what the human can do to fix it.
5. **Dignified privacy:** Explain data practices plainly. We operate an invite-only ledger, use single-session cookies, and do not track or sell member work.

---

## 2. Authentication Error Messages (`copy.authErrors`)

All Better Auth error codes and query parameter flags are mapped to plain-spoken English in `src/lib/copy.ts` and rendered on `/login` and `/access-denied`:

| Error Code / Parameter | Mapped Copy String | Context & User Action |
| :--- | :--- | :--- |
| `UNAUTHORIZED_EMAIL` | `"This email is not on our member whitelist. BrethrenHQ is an invite-only collective for trusted engineers and designers."` | Rendered when an uninvited email attempts sign-in. Provides a link to `/access-denied`. |
| `USER_REVOKED` | `"Your member invite has been revoked by collective administrators."` | Rendered when an email previously authorized has been marked revoked. |
| `ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER` | `"This social account is already linked to another member profile."` | Rendered when an OAuth identity is already bound to another profile in the ledger. |
| `EMAIL_DOES_NOT_MATCH` | `"The email returned by your login provider does not match your existing BrethrenHQ account."` | Rendered when attempting to link an account with a conflicting email. |
| `UNABLE_TO_LINK_ACCOUNT` | `"Could not link this login provider. Please sign in with your original sign-in method."` | Rendered when automated account linking fails verification constraints. |
| `ACCESS_DENIED` | `"Sign-in was cancelled or access was denied by the identity provider."` | Rendered when the user cancels the Google or GitHub authorization prompt. |
| `OAUTH_CALLBACK_ERROR` | `"Could not complete authentication with the provider. Please verify your email is confirmed with them and try again."` | Rendered when token exchange fails or the provider returns an unverified email. |
| `INVALID_STATE` | `"The sign-in request expired or state was mismatched. Please try again."` | Rendered when the browser session or CSRF state token expires before callback. |
| `INVALID_EMAIL_OR_PASSWORD` | `"The email address or password you entered is incorrect."` | Rendered on credential sign-in failures. |
| `MISSING_PROVIDER_CONFIG` | `"OAuth credentials for this provider are not configured on this server."` | Rendered when environment variables for the selected provider are missing. |
| `GENERIC` | `"Could not complete sign in. Please try again or contact a collective administrator."` | Default fallback for unexpected errors. |

---

## 3. Core Interface Strings

### Navigation & Brand
- **Brand name:** `brethren`
- **Suffix:** `hq`
- **Tagline:** `"A private workshop and ledger for software developers and product designers."`
- **Description:** `"An invite-only collective for trusted engineers and designers to share work, code, and prototypes."`

### Sign In & Access
- **Heading:** `"Sign in to BrethrenHQ"`
- **Subheading:** `"Sign-in is limited to authorized members on the invite whitelist."`
- **GitHub button:** `"Continue with GitHub"`
- **Google button:** `"Continue with Google"`
- **Figma button:** `"Continue with Figma"`
- **Access denied heading:** `"This email is not on the member list"`
- **Access denied body:** `"BrethrenHQ is a private workshop for vetted engineers and designers. Your email has not been added to our whitelist."`
- **Access denied action:** `"Ask an active Brother to add you, or try signing in with a different account."`
- **Access denied (revoked):** `"Access for this account has been revoked by collective administrators. If you believe this is an error, please contact a workshop administrator."`
