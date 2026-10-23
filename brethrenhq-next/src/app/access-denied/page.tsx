import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { copy } from '@/lib/copy';
import { formatTitle } from '@/lib/seo';

export const metadata: Metadata = {
  title: formatTitle('Access Restricted'),
  description: 'Invite-only collective access verification for BrethrenHQ.',
  robots: {
    index: false,
    follow: false,
  },
};

interface AccessDeniedPageProps {
  searchParams: Promise<{ email?: string; reason?: string }>;
}

export default async function AccessDeniedPage({ searchParams }: AccessDeniedPageProps) {
  const params = await searchParams;
  const email = params.email;
  const isRevoked = params.reason === 'revoked';

  const heading = isRevoked ? 'Member invite has been revoked' : copy.auth.accessDeniedHeading;
  const body = isRevoked
    ? 'Access for this account has been revoked by collective administrators. If you believe this is an error, please contact a workshop administrator.'
    : copy.auth.accessDeniedBody;
  const actionText = isRevoked
    ? 'Contact a workshop administrator to restore your access, or try signing in with another authorized account.'
    : copy.auth.accessDeniedAction;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-8">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ember)] font-mono text-xl font-bold select-none mx-auto">
        !
      </div>

      <div className="space-y-3">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
          {heading}
        </h1>
        {email && (
          <p className="font-mono text-xs text-[var(--muted)] px-3 py-1 bg-[var(--surface)] border border-[var(--line)] rounded-[4px] inline-block">
            {email}
          </p>
        )}
        <p className="font-sans text-sm sm:text-base text-[var(--muted)] max-w-md mx-auto leading-relaxed">
          {body}
        </p>
      </div>

      <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-5 text-left text-xs text-[var(--muted)] space-y-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink)] font-semibold block">
          What you can do
        </span>
        <p className="leading-relaxed">
          {actionText}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/login">
          <Button variant="primary" size="md">
            Try another account
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline" size="md">
            {copy.auth.returnHome}
          </Button>
        </Link>
      </div>
    </div>
  );
}
