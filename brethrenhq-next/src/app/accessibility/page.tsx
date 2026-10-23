import type { Metadata } from 'next';
import { CURRENT_TERMS_VERSION, TERMS_LAST_UPDATED } from '@/lib/constants';
import { formatTitle, getCanonicalUrl, buildBreadcrumbsJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/shared/json-ld';

export const metadata: Metadata = {
  title: formatTitle('Accessibility Statement'),
  description:
    'Our commitment to digital accessibility, WCAG 2.2 AA standards, and technical specifications for BrethrenHQ.',
  alternates: {
    canonical: getCanonicalUrl('/accessibility'),
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function AccessibilityPage() {
  const breadcrumbs = buildBreadcrumbsJsonLd([
    { name: 'Home', url: '/' },
    { name: 'Accessibility', url: '/accessibility' },
  ]);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <JsonLd data={breadcrumbs} />
      <header className="border-b border-[var(--line)] pb-6 space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          <span>Standards & Inclusion</span>
          <span>·</span>
          <span>Version {CURRENT_TERMS_VERSION}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          Accessibility Statement
        </h1>
        <p className="font-sans text-sm text-[var(--muted)]">
          Last revised: {TERMS_LAST_UPDATED}. Committed to building clean, accessible software for everyone.
        </p>
      </header>

      <div className="prose prose-stone font-sans text-sm sm:text-base leading-relaxed space-y-8 text-[var(--ink)]">
        {/* Commitment */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            1. Our commitment
          </h2>
          <p className="text-[var(--muted)]">
            At BrethrenHQ, craft extends to usability and inclusivity. We believe software tools and portfolios should be readable, navigable, and operable by everyone, including people who rely on screen readers, keyboard-only navigation, speech input, or high-contrast displays.
          </p>
        </section>

        {/* Standard */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            2. Standard and compliance target
          </h2>
          <p className="text-[var(--muted)]">
            We target the <strong className="text-[var(--ink)]">Web Content Accessibility Guidelines (WCAG) 2.2 Level AA</strong> as our baseline design standard. The visual identity, color palette, and component system were engineered from the ground up around accessibility.
          </p>
        </section>

        {/* Concrete Implementations */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            3. Technical implementations
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">High contrast pairings:</strong> Every text and background pairing in both Light and Dark themes strictly meets or exceeds WCAG AA standards (at least 4.5:1 for body copy and 3:1 for large display headlines and UI borders).
            </li>
            <li>
              <strong className="text-[var(--ink)]">Keyboard navigation and focus:</strong> All interactive elements (buttons, links, form inputs) feature a distinct 2px focus ring with an offset (<span className="font-mono text-xs">var(--color-focus-ring)</span>). Focus states are never suppressed.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Motion sensitivity:</strong> Micro-transitions are capped at 150-200ms. All animations respect the visitor&apos;s <span className="font-mono text-xs">prefers-reduced-motion</span> operating system setting.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Semantic HTML structure:</strong> We use native HTML landmark elements (<span className="font-mono text-xs">&lt;header&gt;</span>, <span className="font-mono text-xs">&lt;main&gt;</span>, <span className="font-mono text-xs">&lt;nav&gt;</span>, <span className="font-mono text-xs">&lt;footer&gt;</span>), correct heading hierarchies (<span className="font-mono text-xs">h1</span> through <span className="font-mono text-xs">h3</span>), and accessible table headers.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Theme independence:</strong> Interface mode is switchable between Light and Dark themes, or automatically adapts to the user&apos;s system preference.
            </li>
          </ul>
        </section>

        {/* Known Gaps */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            4. Known gaps and roadmap
          </h2>
          <p className="text-[var(--muted)]">
            While we continually audit our codebase, we recognize areas where improvements can be made:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[var(--muted)]">
            <li>
              <strong className="text-[var(--ink)]">External embedded content:</strong> Third-party Figma previews or live demo sites may contain accessibility barriers outside of BrethrenHQ&apos;s direct control. We provide direct external links for users who prefer native tools.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Mobile table scrolling:</strong> On very narrow viewports, the multi-column Brothers directory table scrolls horizontally; we are refining responsive card layouts for smaller screens.
            </li>
          </ul>
        </section>

        {/* Feedback */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[var(--ink)]">
            5. Feedback and contact
          </h2>
          <p className="text-[var(--muted)]">
            We welcome feedback on the accessibility of BrethrenHQ. If you encounter any barriers or have recommendations, please email our team at <span className="font-mono text-xs text-[var(--ink)] border border-[var(--line)] px-1.5 py-0.5 rounded bg-[var(--surface)]">[LEGAL_CONTACT_EMAIL]</span>. We aim to respond within 2 business days.
          </p>
        </section>
      </div>
    </main>
  );
}
