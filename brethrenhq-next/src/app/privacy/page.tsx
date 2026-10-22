import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy · BrethrenHQ',
  description: 'How we handle your data, sessions, and connected services. Plain words, no legalese.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          Legal & Privacy
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Privacy Policy
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: October 2026. Plain words, no tracking, no selling of member data.
        </p>
      </header>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">1. Who we are</h2>
          <p className="text-[var(--muted)]">
            BrethrenHQ is a private portfolio, directory, and workshop archive for an invited collective of software engineers and designers. We operate this site for our members to showcase work and stay in touch.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">2. What information we collect</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">Account information:</strong> Your name, email address, and profile picture provided when you sign in via Google, GitHub, or Figma.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Profile details:</strong> Your chosen handle, display name, role, location, bio, skills, and external links you choose to share.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Project records:</strong> Titles, descriptions, repository links, design files, live URLs, and screenshots you catalogue.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Security audit logs:</strong> Timestamps of logins, project creations, and permission changes to protect account integrity.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">3. How we use your data</h2>
          <p className="text-[var(--muted)]">
            We use your information solely to render your member profile, display your projects in the collective catalogue, authenticate your sessions, and secure the application. We do not sell, rent, or monetize your information in any way.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">4. Cookies and sessions</h2>
          <p className="text-[var(--muted)]">
            We use a single HttpOnly, Secure, SameSite cookie to keep you signed in. We do not use third-party analytics trackers, advertising beacons, or surveillance cookies.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">5. OAuth tokens and encryption</h2>
          <p className="text-[var(--muted)]">
            When you connect GitHub or Figma to import repositories or frames, access tokens are encrypted at rest using AES-256-GCM before storage. Tokens are only decrypted on the server when making requests on your explicit behalf.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">6. Your controls and deletion</h2>
          <p className="text-[var(--muted)]">
            You can mark your profile or individual projects as private at any time. When you request account deletion from your settings, your profile, projects, tokens, and sessions are immediately and permanently removed from our active database.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">7. Contact</h2>
          <p className="text-[var(--muted)]">
            Questions regarding privacy can be directed to the collective administrator or posted directly in the member workshop.
          </p>
        </section>
      </div>
    </div>
  );
}
