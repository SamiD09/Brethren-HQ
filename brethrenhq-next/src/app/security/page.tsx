import type { Metadata } from 'next';
import Link from 'next/link';
import { CURRENT_TERMS_VERSION, TERMS_LAST_UPDATED } from '@/lib/constants';
import { formatTitle, getCanonicalUrl, buildBreadcrumbsJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: formatTitle('Security & Responsible Disclosure'),
  description:
    'Security practices, safe harbor commitment, and vulnerability disclosure guidelines for BrethrenHQ.',
  alternates: {
    canonical: getCanonicalUrl('/security'),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function SecurityPage() {
  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Security Policy', url: '/security' },
  ]);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <JsonLd data={breadcrumbs} />
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span>Security & Disclosure</span>
          <span>·</span>
          <span>Version {CURRENT_TERMS_VERSION}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Responsible Security Disclosure
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: {TERMS_LAST_UPDATED}. How to report vulnerabilities and how we protect collective data.
        </p>
      </header>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        {/* Commitment */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            1. Our security posture
          </h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is built with security and data integrity as foundational design goals. We value the contributions of independent security researchers who identify weaknesses responsibly and assist us in safeguarding our members&apos; portfolios and accounts.
          </p>
        </section>

        {/* Implemented Controls */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            2. Controls actually implemented
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Encrypted transport:</strong> Strict HTTPS and modern TLS with HSTS enabled on all production endpoints.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Token AEAD encryption:</strong> Third-party OAuth tokens (Figma, GitHub) are encrypted with AES-256-GCM authenticated encryption before database commit.
            </li>
            <li>
              <strong className="text-[var(--ink)]">SSRF protection:</strong> Internal URL scraping routines validate destinations against private network address blocks (RFC 1918 CIDRs, loopbacks, link-local addresses).
            </li>
            <li>
              <strong className="text-[var(--ink)]">Secure sessions:</strong> Server-backed sessions stored in HttpOnly, Secure, SameSite=Lax cookies. We do not store sensitive JWTs or session secrets in browser localStorage.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Database isolation:</strong> Dedicated dev and test branches with automated guards prohibiting execution against production databases.
            </li>
          </ul>
        </section>

        {/* Safe Harbor */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            3. Safe harbor commitment
          </h2>
          <p className="text-[var(--muted)]">
            We will not pursue legal action against security researchers who investigate and report vulnerabilities in good faith and in compliance with this policy. Under safe harbor, you must:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li>Make a good-faith effort to avoid privacy violations, data destruction, and interruption of service.</li>
            <li>Do not modify, exfiltrate, or delete member data that does not belong to you.</li>
            <li>Give us a reasonable timeframe to remediate the vulnerability before public disclosure.</li>
          </ul>
        </section>

        {/* Scope */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            4. Scope
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
            <div className="p-4 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] space-y-2">
              <h3 className="font-mono uppercase font-semibold text-[var(--ink)]">In scope</h3>
              <ul className="list-disc pl-4 space-y-1 text-[var(--muted)]">
                <li>Production domain (<span className="font-mono">brethrenhq.xyz</span>)</li>
                <li>Authentication and session management</li>
                <li>Access control and invite whitelist bypass</li>
                <li>SSRF, injection, and remote code execution</li>
                <li>Sensitive data exposure</li>
              </ul>
            </div>
            <div className="p-4 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] space-y-2">
              <h3 className="font-mono uppercase font-semibold text-[var(--danger)]">Out of scope</h3>
              <ul className="list-disc pl-4 space-y-1 text-[var(--muted)]">
                <li>Denial of Service (DoS / DDoS) attacks</li>
                <li>Social engineering or phishing of members</li>
                <li>Automated volumetric vulnerability scanners</li>
                <li>Attacks on physical infrastructure or offices</li>
                <li>Third-party services (GitHub, Google, Figma)</li>
              </ul>
            </div>
          </div>
        </section>

        {/* How to Report */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            5. How to report
          </h2>
          <p className="text-[var(--muted)]">
            Please report any suspected vulnerability to our security team at:
          </p>
          <div className="p-4 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-xs font-mono space-y-1 text-[var(--muted)]">
            <p className="font-semibold text-[var(--ink)]">Security Contact</p>
            <p>Email: <span className="text-[var(--ember)]">[LEGAL_SECURITY_EMAIL]</span></p>
            <p>Machine-readable policy: <Link href="/.well-known/security.txt" className="text-[var(--ember)] underline">/.well-known/security.txt</Link></p>
          </div>
          <p className="text-xs text-[var(--muted)] pt-2">
            Please include steps to reproduce, relevant URLs, HTTP request/response payloads, and proof-of-concept scripts. We aim to acknowledge reports within 24 hours.
          </p>
        </section>
      </div>
    </main>
  );
}
