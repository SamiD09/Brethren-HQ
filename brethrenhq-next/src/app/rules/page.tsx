import type { Metadata } from 'next';
import Link from 'next/link';
import { CURRENT_TERMS_VERSION, TERMS_LAST_UPDATED } from '@/lib/constants';
import { formatTitle, getCanonicalUrl, buildBreadcrumbsJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: formatTitle('Acceptable Use & Guidelines'),
  description:
    'Community standards, prohibited conduct, reporting mechanisms, and violation procedures for BrethrenHQ.',
  alternates: {
    canonical: getCanonicalUrl('/rules'),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RulesPage() {
  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Acceptable Use', url: '/rules' },
  ]);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <JsonLd data={breadcrumbs} />
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span>Standards & Conduct</span>
          <span>·</span>
          <span>Version {CURRENT_TERMS_VERSION}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Acceptable Use & Guidelines
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: {TERMS_LAST_UPDATED}. Clear rules for maintaining a trusted, professional collective.
        </p>
      </header>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        {/* Philosophy */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            1. Our collective ethos
          </h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is a private workshop built on mutual trust, technical rigor, and craft. Every member has been vouched for by a peer. We treat fellow builders with respect, showcase genuine work, and protect the collective integrity of our tools and directory.
          </p>
        </section>

        {/* Prohibited Conduct */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            2. Prohibited conduct
          </h2>
          <p className="text-[var(--muted)]">
            The following behaviors are strictly prohibited on BrethrenHQ:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Harassment and abuse:</strong> Insults, personal attacks, discrimination, threats, or hate speech targeting any person or group.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Malware and exploits:</strong> Cataloguing repositories or publishing links that distribute trojans, spyware, ransomware, keyloggers, or deliberate security vulnerabilities.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Infringing content:</strong> Uploading, claiming, or showcasing code, designs, or assets that infringe third-party patents, copyrights, or trade secrets. (See our <Link href="/copyright" className="text-[var(--ember)] underline">Copyright Policy</Link>).
            </li>
            <li>
              <strong className="text-[var(--ink)]">Spam and advertising:</strong> Unsolicited promotional campaigns, affiliate link schemes, or automated content generation.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Impersonation and false attribution:</strong> Misrepresenting your identity, claiming projects you did not create or co-create, or falsely claiming affiliation with other collective members.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Scraping and unauthorized access:</strong> Automated scraping, harvesting member contact information, or probing internal encryption mechanisms and private database endpoints.
            </li>
          </ul>
        </section>

        {/* Reporting Process */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            3. How to report a violation
          </h2>
          <p className="text-[var(--muted)]">
            If you encounter content or conduct that violates these rules, you can report it through two direct channels:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">In-app Report tool:</strong> Click the <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">Report</span> button located on any project detail view or member profile page. This enters an encrypted report directly into the administrator audit ledger.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Email:</strong> Send a confidential notice to <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_CONTACT_EMAIL]</span> with links and a brief summary of the issue.
            </li>
          </ul>
        </section>

        {/* Enforcement & Consequences */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            4. What happens on a violation
          </h2>
          <p className="text-[var(--muted)]">
            Reports are reviewed promptly by collective administrators. Depending on the severity and frequency of the violation, we follow a progressive enforcement procedure:
          </p>
          <ol className="list-decimal pl-5 space-y-1.5 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Direct inquiry or warning:</strong> For minor misunderstandings or formatting issues, we reach out directly to the author for correction.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Content removal or hiding:</strong> Projects that infringe copyright, distribute broken links, or compromise platform integrity will be set to private or deleted immediately.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Whitelist revocation:</strong> For malicious conduct, harassment, or intentional copyright theft, the member&apos;s whitelist status will be permanently revoked and their account deleted.
            </li>
          </ol>
        </section>
      </div>
    </main>
  );
}
