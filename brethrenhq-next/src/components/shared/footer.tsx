import Link from 'next/link';
import { Logo } from './logo';
import { copy } from '@/lib/copy';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-[var(--line)] bg-[var(--paper)] py-10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <Logo compact />
            <p className="text-xs text-[var(--muted)] max-w-sm leading-relaxed mt-2 font-sans">
              {copy.brand.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--muted)] font-mono">
            <Link href="/projects" className="hover:text-[var(--ink)] transition-colors">
              {copy.nav.projects}
            </Link>
            <Link href="/brothers" className="hover:text-[var(--ink)] transition-colors">
              {copy.nav.brothers}
            </Link>
            <Link href="/terms" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.terms}
            </Link>
            <Link href="/privacy" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.privacy}
            </Link>
            <Link href="/rules" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.rules}
            </Link>
            <Link href="/copyright" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.copyright}
            </Link>
            <Link href="/cookies" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.cookies}
            </Link>
            <Link href="/accessibility" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.accessibility}
            </Link>
            <Link href="/security" className="hover:text-[var(--ink)] transition-colors">
              {copy.footer.security}
            </Link>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--line)]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] font-mono text-[var(--muted)]">
          <span>{copy.footer.builtForBrothers}</span>
          <span>&copy; {currentYear} {copy.footer.allRightsReserved}</span>
        </div>
      </div>
    </footer>
  );
}
