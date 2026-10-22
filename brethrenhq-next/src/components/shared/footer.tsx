import Link from 'next/link';
import { Logo } from './logo';
import { copy } from '@/lib/copy';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-[var(--line)] bg-[var(--paper)] py-10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <Logo compact />
            <p className="text-xs text-[var(--muted)] max-w-sm leading-relaxed mt-2">
              {copy.brand.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[var(--muted)] font-mono">
            <Link href="/projects" className="hover:text-[var(--ink)] transition-colors">
              {copy.nav.projects}
            </Link>
            <Link href="/brothers" className="hover:text-[var(--ink)] transition-colors">
              {copy.nav.brothers}
            </Link>
            <Link href="/privacy" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.privacy}
            </Link>
            <Link href="/terms" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.terms}
            </Link>
            <span>&copy; {currentYear}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
