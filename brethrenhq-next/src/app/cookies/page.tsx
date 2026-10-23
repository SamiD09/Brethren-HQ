import type { Metadata } from 'next';
import { CURRENT_TERMS_VERSION, PRIVACY_LAST_UPDATED } from '@/lib/constants';
import { formatTitle, getCanonicalUrl, buildBreadcrumbsJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: formatTitle('Cookies & Storage Policy'),
  description:
    'Complete inventory of cookies, local storage, purposes, lifetimes, and privacy exemptions on BrethrenHQ.',
  alternates: {
    canonical: getCanonicalUrl('/cookies'),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CookiesPage() {
  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Cookies Policy', url: '/cookies' },
  ]);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <JsonLd data={breadcrumbs} />
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span>Storage & Tracking</span>
          <span>·</span>
          <span>Version {CURRENT_TERMS_VERSION}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Cookies & Storage Policy
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: {PRIVACY_LAST_UPDATED}. Plain accounting of every cookie and storage key used on BrethrenHQ.
        </p>
      </header>

      {/* Summary Box */}
      <section className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ember)] font-medium">
          Zero tracking beacons
        </h2>
        <p className="font-sans text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
          BrethrenHQ uses <strong className="text-[var(--ink)]">no advertising cookies, no third-party tracking pixels, and no behavioral surveillance scripts</strong>. We store only what is technically necessary to log you in, secure the service, and remember your visual theme preference. Because everything we store is strictly necessary or user-initiated, we do not interrupt your browsing with a cookie consent pop-up.
        </p>
      </section>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        {/* Inventory Table */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            1. Complete inventory of cookies and local storage
          </h2>
          <div className="rounded-[4px] border border-[var(--line)] overflow-hidden">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-[var(--surface)] border-b border-[var(--line)] text-[var(--ink)] font-mono uppercase">
                <tr>
                  <th className="p-3">Key / Cookie</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Purpose</th>
                  <th className="p-3">Duration</th>
                  <th className="p-3">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-[var(--muted)]">
                <tr>
                  <td className="p-3 font-mono font-medium text-[var(--ink)]">
                    better-auth.session_token
                  </td>
                  <td className="p-3">HTTP Cookie (Secure, HttpOnly, SameSite=Lax)</td>
                  <td className="p-3">Maintains authenticated session for logged-in members.</td>
                  <td className="p-3">7 days</td>
                  <td className="p-3 font-medium text-[var(--ink)]">Strictly necessary (Auth exemption)</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-medium text-[var(--ink)]">
                    better-auth.state
                  </td>
                  <td className="p-3">HTTP Cookie (Secure, HttpOnly, SameSite=Lax)</td>
                  <td className="p-3">CSRF protection state validation during OAuth login dance.</td>
                  <td className="p-3">10 minutes (transient)</td>
                  <td className="p-3 font-medium text-[var(--ink)]">Strictly necessary (Security exemption)</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono font-medium text-[var(--ink)]">
                    theme
                  </td>
                  <td className="p-3">localStorage</td>
                  <td className="p-3">Stores member interface appearance choice (light, dark, or system).</td>
                  <td className="p-3">Persistent until cleared</td>
                  <td className="p-3 font-medium text-[var(--ink)]">User-initiated functional preference</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Third-Party Embeds */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            2. Third-party previews (click-to-load)
          </h2>
          <p className="text-[var(--muted)]">
            To prevent external services from tracking your visits without your permission, all third-party embedded frames (such as interactive Figma canvases or live project URLs) are configured as <strong className="text-[var(--ink)]">Click-to-Load</strong>.
          </p>
          <p className="text-[var(--muted)]">
            No connection to external domains or third-party cookies are initiated until you explicitly click the &ldquo;Load preview&rdquo; button. If you prefer not to load the frame, you can open the project directly in a new tab.
          </p>
        </section>

        {/* Legal Justification */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            3. Legal justification and consent rules
          </h2>
          <p className="text-[var(--muted)]">
            Under Article 5(3) of the European ePrivacy Directive (Directive 2002/58/EC as amended), prior user consent is not required for the storage of or access to technical information where the sole purpose is to carry out the transmission of a communication, or where strictly necessary to provide an information society service explicitly requested by the subscriber.
          </p>
          <p className="text-[var(--muted)]">
            Because our authentication cookies are strictly necessary to deliver member access, and the theme setting is directly requested by your interaction with the theme toggle, no consent banner is legally required.
          </p>
        </section>

        {/* Clearing Storage */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            4. Managing your storage
          </h2>
          <p className="text-[var(--muted)]">
            You can delete cookies or local storage data at any time through your browser settings. Signing out of your account revokes and clears your active session cookie.
          </p>
          <p className="text-[var(--muted)]">
            For questions about our storage policies, contact <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_CONTACT_EMAIL]</span>.
          </p>
        </section>
      </div>
    </main>
  );
}
