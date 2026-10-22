import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/shared/empty-state';
import { Logo } from '@/components/shared/logo';
import { COLOR_TOKENS } from '@/lib/constants';

export default function DesignSystemCatalog() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-16">
      {/* Header */}
      <div className="border-b border-[var(--line)] pb-6">
        <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
          Development Only Specimen
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)] mt-1">
          BrethrenHQ Design System
        </h1>
        <p className="text-sm text-[var(--muted)] mt-2 max-w-xl">
          Physical workshop tokens, typography scales, hairline borders, and tactile surfaces.
        </p>
      </div>

      {/* 1. Logo & Brand Assets */}
      <section className="space-y-6">
        <div className="border-b border-[var(--line)] pb-2">
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            1. Brand Identifiers & Monograms
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1 font-mono">
            Crafted in code without AI generators. Tested down to 16px.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-mono">Option 1: Wordmark (Default)</CardTitle>
              <CardDescription>Display serif with mono &apos;hq&apos; and ember dot</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center p-8 bg-[var(--surface-hover)]/30 rounded m-4 border border-[var(--line)]">
              <Logo />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-mono">Option 2: Geometric Monogram</CardTitle>
              <CardDescription>Default for favicon, avatar badges, and mobile</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center p-8 bg-[var(--surface-hover)]/30 rounded m-4 border border-[var(--line)]">
              <Logo compact />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-mono">Option 3: Architectural Monogram</CardTitle>
              <CardDescription>Alternate stencil framing option in /design/logo-options/</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center p-8 bg-[var(--surface-hover)]/30 rounded m-4 border border-[var(--line)]">
              <span className="font-mono text-xs text-[var(--muted)]">[B:HQ Stencil]</span>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 2. Color Palette */}
      <section className="space-y-6">
        <div className="border-b border-[var(--line)] pb-2">
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            2. Pigment Palette & Tokens
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1 font-mono">
            Tested for WCAG AA compliance (&gt;= 4.5:1 text, &gt;= 3.0:1 UI boundaries).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          <div className="p-4 rounded border border-[var(--line)] bg-[var(--paper)]">
            <div className="font-mono text-xs font-semibold">paper</div>
            <div className="font-mono text-[11px] text-[var(--muted)]">Light: {COLOR_TOKENS.light.paper}</div>
            <div className="font-mono text-[11px] text-[var(--muted)]">Dark: {COLOR_TOKENS.dark.paper}</div>
          </div>
          <div className="p-4 rounded border border-[var(--line)] bg-[var(--surface)]">
            <div className="font-mono text-xs font-semibold">surface</div>
            <div className="font-mono text-[11px] text-[var(--muted)]">Light: {COLOR_TOKENS.light.surface}</div>
            <div className="font-mono text-[11px] text-[var(--muted)]">Dark: {COLOR_TOKENS.dark.surface}</div>
          </div>
          <div className="p-4 rounded border border-[var(--line)] bg-[var(--ink)] text-[var(--paper)]">
            <div className="font-mono text-xs font-semibold">ink</div>
            <div className="font-mono text-[11px] opacity-80">Light: {COLOR_TOKENS.light.ink}</div>
            <div className="font-mono text-[11px] opacity-80">Dark: {COLOR_TOKENS.dark.ink}</div>
          </div>
          <div className="p-4 rounded border border-[var(--line)] bg-[var(--muted)] text-[var(--paper)]">
            <div className="font-mono text-xs font-semibold">muted</div>
            <div className="font-mono text-[11px] opacity-80">Light: {COLOR_TOKENS.light.muted}</div>
            <div className="font-mono text-[11px] opacity-80">Dark: {COLOR_TOKENS.dark.muted}</div>
          </div>
          <div className="p-4 rounded border border-[var(--line)] bg-[var(--ember)] text-white">
            <div className="font-mono text-xs font-semibold">ember</div>
            <div className="font-mono text-[11px] opacity-90">Light: {COLOR_TOKENS.light.ember}</div>
            <div className="font-mono text-[11px] opacity-90">Dark: {COLOR_TOKENS.dark.ember}</div>
          </div>
          <div className="p-4 rounded border border-[var(--line)] bg-[var(--moss)] text-white">
            <div className="font-mono text-xs font-semibold">moss</div>
            <div className="font-mono text-[11px] opacity-90">Light: {COLOR_TOKENS.light.moss}</div>
            <div className="font-mono text-[11px] opacity-90">Dark: {COLOR_TOKENS.dark.moss}</div>
          </div>
        </div>
      </section>

      {/* 3. Typography Scale */}
      <section className="space-y-6">
        <div className="border-b border-[var(--line)] pb-2">
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            3. Typography Hierarchy
          </h2>
          <p className="text-xs text-[var(--muted)] mt-1 font-mono">
            Newsreader (serif titles) + Instrument Sans (humanist UI) + JetBrains Mono (technical data).
          </p>
        </div>

        <div className="space-y-4 max-w-2xl">
          <div>
            <span className="font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider block mb-1">Display Title (Newsreader 40px)</span>
            <h1 className="font-serif text-4xl font-semibold text-[var(--ink)]">
              A private home for the builders we trust.
            </h1>
          </div>
          <div>
            <span className="font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider block mb-1">Section Heading (Newsreader 28px)</span>
            <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
              Directory of Brothers &amp; Members
            </h2>
          </div>
          <div>
            <span className="font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider block mb-1">Body Text (Instrument Sans 15px)</span>
            <p className="font-sans text-sm text-[var(--ink)] leading-relaxed">
              BrethrenHQ is built on vetted trust. We share work in progress, designs, and code repositories among verified members.
            </p>
          </div>
          <div>
            <span className="font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider block mb-1">Metadata Mono (JetBrains Mono 12px)</span>
            <p className="font-mono text-xs text-[var(--muted)]">
              Updated 2026-10-22T21:45:00Z · 14 repositories synced · commit 7fa68c2
            </p>
          </div>
        </div>
      </section>

      {/* 4. Buttons */}
      <section className="space-y-6">
        <div className="border-b border-[var(--line)] pb-2">
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            4. Buttons (4px radius, flat)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary" size="md">Primary action</Button>
          <Button variant="secondary" size="md">Secondary</Button>
          <Button variant="outline" size="md">Outline</Button>
          <Button variant="ghost" size="md">Ghost</Button>
          <Button variant="danger" size="md">Danger zone</Button>
          <Button variant="primary" size="sm">Small</Button>
          <Button variant="primary" size="lg">Large</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
      </section>

      {/* 5. Inputs */}
      <section className="space-y-6">
        <div className="border-b border-[var(--line)] pb-2">
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            5. Form Inputs
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl">
          <Input label="Default input" placeholder="Ada Lovelace" />
          <Input
            label="With helper text"
            placeholder="ada@example.com"
            helperText="We will check your email against the whitelist."
          />
          <Input
            label="Error state"
            defaultValue="invalid-format"
            error="Please provide a valid HTTPS URL."
          />
        </div>
      </section>

      {/* 6. Badges & Avatars */}
      <section className="space-y-6">
        <div className="border-b border-[var(--line)] pb-2">
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            6. Badges &amp; Deterministic Pigment Avatars
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">TypeScript</Badge>
            <Badge variant="ember">Active invite</Badge>
            <Badge variant="moss">Verified Brother</Badge>
            <Badge variant="muted">Revoked</Badge>
            <Badge variant="outline">Web app</Badge>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <Avatar name="Ada Lovelace" size="sm" />
            <Avatar name="Samuel Akwev" size="md" />
            <Avatar name="Kofi Mensah" size="lg" />
            <Avatar name="Zainab Al-Mansoor" size="xl" />
          </div>
        </div>
      </section>

      {/* 7. Empty State */}
      <section className="space-y-6">
        <div className="border-b border-[var(--line)] pb-2">
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink)]">
            7. Honest Empty State
          </h2>
        </div>

        <EmptyState
          title="No projects added yet"
          description="You haven't showcased any work in your portfolio. Import a GitHub repository or add a project manually."
          action={<Button variant="primary">Add your first project</Button>}
          className="max-w-xl"
        />
      </section>
    </div>
  );
}
