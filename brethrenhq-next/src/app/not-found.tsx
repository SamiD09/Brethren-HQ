import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { copy } from '@/lib/copy';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 sm:py-32 text-center space-y-6">
      <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--muted)] border border-[var(--line)] px-2.5 py-1 rounded-[4px] bg-[var(--surface)]">
        <span>Error 404</span>
        <span>&middot;</span>
        <span>Not Found</span>
      </div>

      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink)]">
        Page not found
      </h1>

      <p className="font-sans text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-md mx-auto">
        {copy.errors.notFound}
      </p>

      <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button variant="primary" size="md">
            Return to home
          </Button>
        </Link>
        <Link href="/projects">
          <Button variant="secondary" size="md">
            Browse projects
          </Button>
        </Link>
      </div>
    </div>
  );
}
