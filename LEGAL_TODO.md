# Legal & Compliance Checklist (LEGAL_TODO.md)

**Application:** BrethrenHQ (`brethrenhq.xyz`)  
**Status:** Code Rebuild Complete (Version 2.0)  
**Notice:** Neither the engineering assistant nor the repository owners are practicing attorneys. This document tracks all placeholders, legal questions requiring qualified counsel review, and operational configuration steps necessary before formal launch.

---

## 1. Placeholders Requiring Operator Details

The following placeholders are deliberately marked in the source code to avoid fabricating legal entities or jurisdictions. Replace each placeholder with your actual organization details:

| Placeholder Key | Files Where Used | Expected Value & Example |
| :--- | :--- | :--- |
| `[LEGAL_OPERATOR_NAME]` | `/privacy`, `/terms`, `/copyright`, `/rules` | Legal business name or natural person operating the collective (e.g. *"Samuel Akwev"* or *"BrethrenHQ Collective Limited"*). |
| `[LEGAL_CONTACT_EMAIL]` | `/privacy`, `/terms`, `/rules`, `/accessibility`, `/cookies` | Central contact address for member inquiries and privacy requests (e.g. `privacy@brethrenhq.xyz` or `hello@brethrenhq.xyz`). |
| `[LEGAL_SECURITY_EMAIL]` | `/security`, `/.well-known/security.txt` | Dedicated mailbox receiving vulnerability reports (e.g. `security@brethrenhq.xyz`). |
| `[LEGAL_COPYRIGHT_AGENT_EMAIL]` | `/copyright` | Designated DMCA and copyright compliance agent address (e.g. `copyright@brethrenhq.xyz`). |
| `[LEGAL_GOVERNING_LAW_PLACEHOLDER]` | `/terms` | Applicable jurisdiction laws (e.g. *"the laws of England and Wales"* or *"the laws of the State of Delaware"*). |
| `[LEGAL_JURISDICTION_PLACEHOLDER]` | `/terms` | Designated court venue for dispute resolution (e.g. *"the courts of London, United Kingdom"*). |
| `[LEGAL_REGULATOR_PLACEHOLDER]` | `/privacy` | Supervisory data protection authority (e.g. *"the Information Commissioner's Office (ICO) in the United Kingdom"*). |

---

## 2. Issues Requiring Qualified Legal Counsel Review

### 2.1 Enforceability of Plain-Language Liability Disclaimers
- **Context:** In `/terms` Section 8, the warranty and liability disclaimer was intentionally rewritten in plain, human-spoken English rather than traditional ALL-CAPS boilerplate.
- **Counsel Question:** Does this plain-language disclaimer satisfy statutory notice requirements under applicable consumer protection legislation (e.g. UK Consumer Rights Act 2015, EU Unfair Terms in Consumer Contracts Directive, or US Uniform Commercial Code)?

### 2.2 Persistent Session Duration & "Keep Me Signed In" Opt-In
- **Context:** Better Auth session tokens default to a 7-day rolling duration, and the sign-in screen plainly states *"Signing in keeps you signed in on this device for 7 days."*
- **Counsel Question:** Under the EU ePrivacy Directive and local regulator interpretations (e.g. CNIL, ICO), does a 7-day persistent authentication cookie require an explicit *"Keep me signed in"* opt-in checkbox, or is user sign-in sufficient to qualify as strictly necessary for authentication under Article 5(3)?

### 2.3 Age Requirement (16 vs. 18 Years)
- **Context:** `/privacy` Section 10 currently sets 16 years as the minimum age for participation.
- **Counsel Question:** Considering that members may showcase commercial software or collaborate on intellectual property, should the minimum age threshold be raised to 18 (age of majority) to prevent contract unenforceability with minors?

### 2.4 International Cross-Border Data Transfers
- **Context:** BrethrenHQ infrastructure (Vercel, Neon PostgreSQL in AWS us-east-1, Cloudinary) processes data in the United States, while members may reside in the UK, EU, Africa, and globally.
- **Counsel Question:** Confirm that the Standard Contractual Clauses (SCCs) and EU-US Data Privacy Framework agreements provided by Vercel, Neon, and Cloudinary satisfy your organization's cross-border compliance obligations.

### 2.5 DMCA Copyright Office Designated Agent Registration
- **Context:** `/copyright` outlines a DMCA-compliant takedown procedure and designates a copyright agent email.
- **Counsel Question:** If the operating entity is subject to United States jurisdiction, ensure you formally register the designated agent with the U.S. Copyright Office online directory (statutory $6 fee) to preserve safe harbor immunity under 17 U.S.C. § 512(c).

---

## 3. Operational & Manual Action Items for the Administrator

- [ ] **Mailbox Setup:** Configure MX records and forwarders for:
  - `privacy@brethrenhq.xyz`
  - `security@brethrenhq.xyz`
  - `copyright@brethrenhq.xyz`
- [ ] **Search & Replace Placeholders:** Run a repository search for `[LEGAL_` and replace all placeholders with verified legal details.
- [ ] **Regulator Registration:** If operating from the United Kingdom, verify whether the collective is required to pay the annual data protection fee to the Information Commissioner's Office (ICO).
- [ ] **PGP Key Publication:** Optionally publish a public PGP key at `https://brethrenhq.xyz/pgp-key.txt` and reference it in `/.well-known/security.txt` for encrypted vulnerability reports.
- [ ] **Terms Version Governance:** When materially updating terms in the future, increment `CURRENT_TERMS_VERSION` in `src/lib/constants.ts` to trigger automatic re-acceptance for all active members.
