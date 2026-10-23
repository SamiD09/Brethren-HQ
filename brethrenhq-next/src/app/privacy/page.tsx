import type { Metadata } from 'next';
import Link from 'next/link';
import { CURRENT_TERMS_VERSION, PRIVACY_LAST_UPDATED } from '@/lib/constants';
import { formatTitle, getCanonicalUrl, buildBreadcrumbsJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: formatTitle('Privacy Policy'),
  description:
    'Plain-spoken privacy disclosures, data processing records, subprocessors, and member rights.',
  alternates: {
    canonical: getCanonicalUrl('/privacy'),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPage() {
  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Privacy Policy', url: '/privacy' },
  ]);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <JsonLd data={breadcrumbs} />
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span>Legal & Privacy</span>
          <span>·</span>
          <span>Version {CURRENT_TERMS_VERSION}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Privacy Policy
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: {PRIVACY_LAST_UPDATED}. Plain words, honest engineering facts, zero tracking beacons.
        </p>
      </header>

      {/* Summary Box */}
      <section className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ember)] font-medium">
          Summary at a glance
        </h2>
        <ul className="list-disc pl-5 font-sans text-xs sm:text-sm text-[var(--muted)] space-y-1.5 leading-relaxed">
          <li>
            <strong className="text-[var(--ink)]">Private collective:</strong> BrethrenHQ is an invite-only portfolio and directory. We collect only what is necessary to run the workshop.
          </li>
          <li>
            <strong className="text-[var(--ink)]">Zero surveillance cookies:</strong> No tracking beacons, no surveillance cookies, and no third-party marketing trackers are used on BrethrenHQ.
          </li>
          <li>
            <strong className="text-[var(--ink)]">Zero advertising or sale of data:</strong> We do not sell, rent, monetize, or broker your personal information.
          </li>
          <li>
            <strong className="text-[var(--ink)]">Full member rights:</strong> You can download a machine-readable JSON export of your data or permanently delete your account at any time in Settings.
          </li>
          <li>
            <strong className="text-[var(--ink)]">Click-to-load embeds:</strong> Third-party previews (Figma, live sites) do not load cookies or scripts until you click them.
          </li>
        </ul>
      </section>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        {/* Section 1: Operator */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            1. Who runs this service
          </h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is operated by <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_OPERATOR_NAME]</span> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;the collective&rdquo;). For all privacy inquiries, data subject requests, or security notices, you can contact our designated administrator at <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_CONTACT_EMAIL]</span>.
          </p>
        </section>

        {/* Section 2: Data Collection */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            2. Information we collect
          </h2>
          <p className="text-[var(--muted)]">
            We collect personal information directly from you when you register, sign in, update your profile, or catalogue projects:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Account identity:</strong> Name, verified email address, and avatar image provided by your OAuth identity provider (GitHub or Google) during whitelist verification.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Profile information:</strong> Your username handle, display name, professional role title, technical skills, approximate location, portfolio URL, external profile links, and contact email. You choose which contact fields are visible to public visitors.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Project records:</strong> Titles, descriptions, repository URLs, live demo URLs, screenshots, and tool tags catalogued in your portfolio.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Connected service credentials:</strong> When you connect GitHub or Figma to import repositories or design boards, we store OAuth tokens. These tokens are encrypted at rest using AES-256-GCM authenticated encryption with a dedicated server-side encryption key and are never exposed to the browser.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Session & connection telemetry:</strong> We store a secure, HTTP-only cookie to authenticate your browser session. Ephemeral server connection logs (IP address, user agent, timestamps) are generated for security defense and rate limiting.
            </li>
          </ul>
        </section>

        {/* Section 3: Purposes and Lawful Bases */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            3. Why we process your data and lawful bases
          </h2>
          <div className="space-y-2 text-[var(--muted)]">
            <p>Under data protection law (including GDPR and UK GDPR), we process personal data under the following lawful bases:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="text-[var(--ink)]">Contractual necessity:</strong> To deliver member directory and portfolio services as agreed in our <Link href="/terms" className="text-[var(--ember)] underline">Terms of Use</Link>.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Legitimate interests:</strong> To protect account security, maintain the invite-only whitelist, prevent abuse and automated scraping, and enforce workshop guidelines.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Consent:</strong> For voluntary integrations such as connecting Figma or GitHub accounts, which you can disconnect at any time.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 4: Data Retention */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            4. Data retention periods
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Active member profiles and projects:</strong> Retained for the duration of your membership until you edit or delete them.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Session tokens:</strong> Expire automatically after 7 days of inactivity.
            </li>
            <li>
              <strong className="text-[var(--ink)]">OAuth integration tokens:</strong> Deleted immediately when you disconnect the service in settings or delete your account.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Server access logs:</strong> Retained for 30 days for abuse prevention and security monitoring, after which they are automatically purged.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Account deletion:</strong> When you delete your account, your profile, projects, tokens, and active sessions are permanently erased. Minimal audit log entries (such as the fact that an account deletion occurred) are retained with personal identifiers removed (anonymized).
            </li>
          </ul>
        </section>

        {/* Section 5: Named Subprocessors */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            5. Who processes your data (named subprocessors)
          </h2>
          <p className="text-[var(--muted)]">
            We partner with trusted infrastructure and technical providers to host and operate BrethrenHQ. Each provider is bound by strict confidentiality and data protection obligations:
          </p>
          <div className="rounded-[4px] border border-[var(--line)] overflow-hidden">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[var(--surface)] border-b border-[var(--line)] text-[var(--ink)] font-mono uppercase">
                <tr>
                  <th className="p-3">Processor</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--muted)]">
                <tr>
                  <td className="p-3 font-medium text-[var(--ink)]">Vercel Inc.</td>
                  <td className="p-3">Application hosting, edge routing, build pipeline</td>
                  <td className="p-3">United States</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[var(--ink)]">Neon Inc.</td>
                  <td className="p-3">Serverless PostgreSQL database hosting</td>
                  <td className="p-3">United States (AWS us-east-1)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[var(--ink)]">Cloudinary Ltd.</td>
                  <td className="p-3">Avatar and project thumbnail storage and delivery</td>
                  <td className="p-3">United States / Israel</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[var(--ink)]">Microlink</td>
                  <td className="p-3">Automated screenshot generation for verified project URLs</td>
                  <td className="p-3">European Union / United States</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-[var(--ink)]">GitHub Inc. / Google LLC / Figma Inc.</td>
                  <td className="p-3">OAuth identity authentication and API integrations</td>
                  <td className="p-3">United States</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 6: International Transfers */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            6. International data transfers
          </h2>
          <p className="text-[var(--muted)]">
            Because our cloud infrastructure providers (Vercel, Neon, Cloudinary) operate facilities in the United States and globally, your information may be transferred across international borders. Where data transfers occur outside the European Economic Area or UK, we rely on Standard Contractual Clauses (SCCs) and adherence to recognized data privacy frameworks to ensure appropriate safeguards.
          </p>
        </section>

        {/* Section 7: Cookies & Storage */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            7. Cookies and browser storage
          </h2>
          <p className="text-[var(--muted)]">
            We use only strictly necessary authentication cookies and client storage for your theme preference. We do not use third-party tracking cookies or advertising pixels. For a full inventory, read our dedicated <Link href="/cookies" className="text-[var(--ember)] underline">Cookies and Storage Policy</Link>.
          </p>
        </section>

        {/* Section 8: Security Measures */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            8. Technical security measures
          </h2>
          <p className="text-[var(--muted)]">
            We take data security seriously and have engineered specific protections into the application architecture:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Encryption in transit:</strong> All traffic is served over HTTPS/TLS with strict HTTP Strict Transport Security (HSTS).
            </li>
            <li>
              <strong className="text-[var(--ink)]">Token encryption at rest:</strong> Third-party OAuth tokens (Figma, GitHub) are encrypted with AES-256-GCM before database storage.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Database isolation:</strong> Enforced SSL mode requirement for all database connections and strict branch segregation.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Network SSRF protection:</strong> Private CIDR range blocking preventing server-side request forgery during preview scraping.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Secure cookies:</strong> Session tokens are stored in HttpOnly, Secure, SameSite=Lax cookies with zero client JavaScript exposure.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Accurate claims:</strong> We do not claim &ldquo;end-to-end encryption&rdquo; as this is a collective repository where authorized metadata is rendered for members.
            </li>
          </ul>
        </section>

        {/* Section 9: Member Rights */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            9. Your rights and controls
          </h2>
          <p className="text-[var(--muted)]">
            Regardless of your jurisdiction, we respect your fundamental data rights:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Right to Access and Portability:</strong> You can download a complete, machine-readable JSON export of your profile, projects, and metadata anytime from your account settings.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Right to Rectification:</strong> You can edit any profile detail or project record at any time.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Right to Erasure (Deletion):</strong> You can permanently delete your account directly from account settings.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Right to Object / Restrict:</strong> You can set your profile or projects to private with a single toggle.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Right to Lodge a Complaint:</strong> You have the right to lodge a complaint with your local data protection supervisory authority (<span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_REGULATOR_PLACEHOLDER]</span>).
            </li>
          </ul>
        </section>

        {/* Section 10: Minimum Age */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            10. Age limitations
          </h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is a professional collective workspace intended solely for individuals aged 16 years or older (or the age of majority in your jurisdiction). We do not knowingly solicit or collect data from children under 16.
          </p>
        </section>

        {/* Section 11: Policy Changes */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            11. Changes to this policy
          </h2>
          <p className="text-[var(--muted)]">
            If we make material changes to how we process personal data, we will increment the policy version number and notify active members. You will be prompted to review and accept the revised terms upon your next sign-in.
          </p>
        </section>

        {/* Section 12: Contact */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            12. Contact
          </h2>
          <p className="text-[var(--muted)]">
            To exercise your rights or ask questions regarding this policy, write to our administrator at <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_CONTACT_EMAIL]</span>.
          </p>
        </section>
      </div>
    </main>
  );
}
