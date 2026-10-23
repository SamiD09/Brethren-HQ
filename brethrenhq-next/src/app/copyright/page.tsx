import type { Metadata } from 'next';
import { CURRENT_TERMS_VERSION, TERMS_LAST_UPDATED } from '@/lib/constants';
import { formatTitle, getCanonicalUrl, buildBreadcrumbsJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: formatTitle('Copyright & Takedown Policy'),
  description:
    'Procedures for reporting copyright infringement, DMCA notices, and counter-notices on BrethrenHQ.',
  alternates: {
    canonical: getCanonicalUrl('/copyright'),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CopyrightPage() {
  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Copyright Policy', url: '/copyright' },
  ]);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <JsonLd data={breadcrumbs} />
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span>Intellectual Property</span>
          <span>·</span>
          <span>Version {CURRENT_TERMS_VERSION}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Copyright & Takedown Policy
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: {TERMS_LAST_UPDATED}. Clear procedures for protecting creative work and reporting infringement.
        </p>
      </header>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        {/* Commitment */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            1. Our commitment to creators
          </h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ respects the intellectual property rights of software developers, designers, and authors. We expect all collective members to catalogue only code, interfaces, and media they created or have the legal right to feature. We respond expeditiously to legitimate notices of copyright infringement under applicable laws, including the Digital Millennium Copyright Act (17 U.S.C. § 512).
          </p>
        </section>

        {/* Notice Requirements */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            2. How to submit an infringement notice
          </h2>
          <p className="text-[var(--muted)]">
            If you are a copyright owner or an authorized agent and believe content on BrethrenHQ infringes your rights, send a written notice to our designated copyright agent containing the following details:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Identification of the copyrighted work:</strong> A description or link to the original copyrighted material you claim has been infringed.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Location on BrethrenHQ:</strong> The exact URL (e.g. <span className="font-mono text-xs">https://brethrenhq.xyz/project/...</span>) of the material you claim is infringing.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Your contact details:</strong> Your full name, mailing address, telephone number, and email address.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Good-faith statement:</strong> A statement that you have a good-faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Accuracy statement:</strong> A statement, made under penalty of perjury, that the information in your notice is accurate and that you are the copyright owner or authorized to act on their behalf.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Signature:</strong> A physical or electronic signature of the copyright owner or authorized representative.
            </li>
          </ul>
        </section>

        {/* Designated Agent */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            3. Designated copyright agent
          </h2>
          <div className="p-4 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-xs font-mono space-y-1.5 text-[var(--muted)]">
            <p className="font-semibold text-[var(--ink)]">BrethrenHQ Copyright Compliance</p>
            <p>Attn: Designated DMCA / Copyright Agent</p>
            <p>Email: <span className="text-[var(--ember)]">[LEGAL_COPYRIGHT_AGENT_EMAIL]</span></p>
            <p>Operator: <span className="text-[var(--ink)]">[LEGAL_OPERATOR_NAME]</span></p>
          </div>
        </section>

        {/* In-App Report Link */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            4. In-app reporting option
          </h2>
          <p className="text-[var(--muted)]">
            Members and visitors can also use the built-in <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">Report</span> link on any project or profile page, selecting &ldquo;Copyright or Intellectual Property infringement&rdquo;. This alerts administrators immediately.
          </p>
        </section>

        {/* Counter-Notice */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            5. Counter-notice procedure
          </h2>
          <p className="text-[var(--muted)]">
            If a member believes their catalogued project was removed or disabled by mistake or misidentification, they may file a written counter-notice to our designated agent. Upon receipt of a valid counter-notice, we will provide a copy to the original complaining party. If no legal action is initiated within 10-14 business days, we may restore the removed material.
          </p>
        </section>
      </div>
    </main>
  );
}
