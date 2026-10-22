import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use · BrethrenHQ',
  description: 'Member terms and community workshop guidelines for BrethrenHQ.',
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          Legal & Guidelines
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Terms of Use
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: October 2026. A clear agreement between members of BrethrenHQ.
        </p>
      </header>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">1. Membership and Access</h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is an invite-only collective portfolio and collaboration space. Access to authenticated member features requires an email on the active whitelist. Access cannot be transferred, sold, or shared.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">2. Ownership of Work</h2>
          <p className="text-[var(--muted)]">
            You retain all intellectual property rights and full ownership of any code, designs, images, and text you catalogue on BrethrenHQ. By adding a project to the public directory, you grant BrethrenHQ a non-exclusive license to display the thumbnail, title, and metadata in the collective index.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">3. Member Standards</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--muted)]">
            <li>Catalogue only work you created, co-created, or have the right to showcase.</li>
            <li>Do not attempt to scrape private member directories or reverse-engineer encrypted tokens.</li>
            <li>Maintain respect, professionalism, and honesty when collaborating with fellow members.</li>
            <li>Do not use the platform for distribution of malware, spam, or abusive material.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">4. Service Availability</h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is provided as a private cooperative service on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. We strive for high uptime and data integrity, but we recommend retaining primary backups of your source repositories and design files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">5. Suspension and Removal</h2>
          <p className="text-[var(--muted)]">
            Administrators reserve the right to remove projects, suspend access, or revoke whitelist status if a member violates these terms, breaches copyright, or compromises collective security.
          </p>
        </section>
      </div>
    </div>
  );
}
