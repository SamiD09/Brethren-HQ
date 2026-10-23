import type { Metadata } from 'next';
import Link from 'next/link';
import { CURRENT_TERMS_VERSION, TERMS_LAST_UPDATED } from '@/lib/constants';
import { formatTitle, getCanonicalUrl, buildBreadcrumbsJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: formatTitle('Terms of Use'),
  description:
    'Member terms, content ownership, acceptable use, and workshop agreements for BrethrenHQ.',
  alternates: {
    canonical: getCanonicalUrl('/terms'),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsPage() {
  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Terms of Use', url: '/terms' },
  ]);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <JsonLd data={breadcrumbs} />
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span>Legal & Guidelines</span>
          <span>·</span>
          <span>Version {CURRENT_TERMS_VERSION}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Terms of Use
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: {TERMS_LAST_UPDATED}. A plain agreement between members of the BrethrenHQ collective.
        </p>
      </header>

      {/* Summary Box */}
      <section className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ember)] font-medium">
          Summary of principles
        </h2>
        <ul className="list-disc pl-5 font-sans text-xs sm:text-sm text-[var(--muted)] space-y-1.5 leading-relaxed">
          <li>
            <strong className="text-[var(--ink)]">Private and invite-only:</strong> Access is restricted to vetted developers and designers on the member whitelist.
          </li>
          <li>
            <strong className="text-[var(--ink)]">You own your work:</strong> You retain complete intellectual property rights and copyright to everything you build and catalogue here.
          </li>
          <li>
            <strong className="text-[var(--ink)]">Craft and honesty:</strong> Showcase only genuine work you created or co-created. No spam, malware, or abusive conduct.
          </li>
          <li>
            <strong className="text-[var(--ink)]">Direct controls:</strong> You can edit, unpublish, or delete your account and projects at any time.
          </li>
        </ul>
      </section>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        {/* Section 1: The Service */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            1. What BrethrenHQ is
          </h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is a private workshop, portfolio directory, and archive operated for an invited collective of software engineers, systems programmers, and product designers. The platform enables members to curate their work, collaborate, and share verifiable prototypes.
          </p>
        </section>

        {/* Section 2: Eligibility & Invites */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            2. Eligibility and membership invites
          </h2>
          <p className="text-[var(--muted)]">
            Participation is by invitation only. To access authenticated member features, your email address must be active on the collective whitelist maintained by administrators. Whitelist entries and member accounts cannot be sold, transferred, or assigned to any third party.
          </p>
        </section>

        {/* Section 3: Accounts & Security */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            3. Accounts and credentials
          </h2>
          <p className="text-[var(--muted)]">
            You are responsible for maintaining the confidentiality and security of the identity accounts (GitHub, Google, or password) you use to authenticate with BrethrenHQ. If you believe your credentials have been compromised, please notify us immediately and use the &ldquo;Sign out of all devices&rdquo; feature in account settings.
          </p>
        </section>

        {/* Section 4: Content Ownership & Limited License */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            4. Content ownership and limited license
          </h2>
          <div className="space-y-2 text-[var(--muted)]">
            <p>
              <strong className="text-[var(--ink)]">You retain 100% ownership:</strong> You keep full copyright, trademark, and intellectual property ownership over all code, design files, images, titles, and text you catalogue on BrethrenHQ. We claim no ownership over your work.
            </p>
            <p>
              <strong className="text-[var(--ink)]">Limited license to operate the service:</strong> By cataloguing a project or publishing a profile, you grant BrethrenHQ a non-exclusive, worldwide, royalty-free license solely to host, index, display, and format your submitted content to operate the collective showcase, search directory, and link preview cards.
            </p>
          </div>
        </section>

        {/* Section 5: Acceptable Use */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            5. Acceptable use and standards
          </h2>
          <p className="text-[var(--muted)]">
            All members must abide by our <Link href="/rules" className="text-[var(--ember)] underline">Acceptable Use & Community Guidelines</Link>. You agree not to catalogue infringing work, distribute malicious code, scrape private member directories, or harass other builders.
          </p>
        </section>

        {/* Section 6: Connected Services */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            6. Connected third-party services
          </h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ allows you to connect external accounts (such as GitHub and Figma) to import metadata. Your use of those external services remains governed by their respective terms and privacy policies. You can revoke BrethrenHQ&apos;s connection tokens in your profile settings or through the third party at any time.
          </p>
        </section>

        {/* Section 7: Suspension & Content Removal */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            7. Suspension and content moderation
          </h2>
          <p className="text-[var(--muted)]">
            Administrators reserve the right to remove or unpublish projects, hide member profiles, or revoke whitelist authorization if content violates community standards, infringes third-party copyright, or threatens the operational integrity of the collective.
          </p>
        </section>

        {/* Section 8: Warranty and Liability Disclaimer */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            8. Warranty and limitation of liability
          </h2>
          <div className="space-y-2 text-[var(--muted)] bg-[var(--surface)] p-4 rounded-[4px] border border-[var(--line)]">
            <p className="text-xs font-mono text-[var(--ember)] uppercase">
              Notice for legal review: Plain-language liability terms
            </p>
            <p>
              BrethrenHQ is provided as a cooperative platform on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, whether express or implied. While we employ rigorous engineering practices to maintain uptime and security, we cannot guarantee uninterrupted access.
            </p>
            <p>
              To the fullest extent permitted by applicable law, the collective and its operators will not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your access to or inability to use the platform.
            </p>
          </div>
        </section>

        {/* Section 9: Termination */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            9. Termination
          </h2>
          <p className="text-[var(--muted)]">
            You may terminate your agreement with BrethrenHQ at any time by deleting your account in settings. We may suspend or terminate your access if you materially breach these terms or community guidelines.
          </p>
        </section>

        {/* Section 10: Governing Law */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            10. Governing law and dispute resolution
          </h2>
          <p className="text-[var(--muted)]">
            These terms are governed by the laws of <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_GOVERNING_LAW_PLACEHOLDER]</span>, without regard to conflict of law principles. Any legal disputes arising under these terms shall be subject to the exclusive jurisdiction of the courts located in <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_JURISDICTION_PLACEHOLDER]</span>.
          </p>
        </section>

        {/* Section 11: Changes */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            11. Updates to these terms
          </h2>
          <p className="text-[var(--muted)]">
            When we make substantive changes to these terms, we will publish the revised version and notify active members. Continued participation following notice constitutes agreement to the updated terms.
          </p>
        </section>

        {/* Section 12: Contact */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            12. Contact
          </h2>
          <p className="text-[var(--muted)]">
            Questions regarding these terms should be addressed to our administrator at <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_CONTACT_EMAIL]</span>.
          </p>
        </section>
      </div>
    </main>
  );
}
