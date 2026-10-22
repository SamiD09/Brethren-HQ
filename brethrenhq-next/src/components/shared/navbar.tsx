'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';
import { Button } from '@/components/ui/button';
import { copy } from '@/lib/copy';
import { useSession } from '@/lib/auth-client';

interface NavbarProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  } | null;
  profileSlug?: string | null;
}

export function Navbar({ user: initialUser, profileSlug }: NavbarProps) {
  const pathname = usePathname();
  const session = useSession();
  const currentUser = initialUser !== undefined ? initialUser : session?.data?.user;

  const isProjects = pathname.startsWith('/projects') || pathname.startsWith('/project/');
  const isBrothers = pathname.startsWith('/brothers');
  const isAdmin = pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--line)] bg-[var(--paper)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium">
            <Link
              href="/projects"
              className={`transition-colors ${
                isProjects
                  ? 'text-[var(--ink)] font-semibold'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {copy.nav.projects}
            </Link>
            <Link
              href="/brothers"
              className={`transition-colors ${
                isBrothers
                  ? 'text-[var(--ink)] font-semibold'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {copy.nav.brothers}
            </Link>
            {(currentUser as { role?: string } | undefined)?.role === 'admin' && (
              <Link
                href="/admin"
                className={`transition-colors ${
                  isAdmin
                    ? 'text-[var(--ink)] font-semibold'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {copy.nav.admin}
              </Link>
            )}
          </nav>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link href={profileSlug ? `/profile/${profileSlug}` : '/profile/edit'}>
                <Button variant="secondary" size="sm">
                  {copy.nav.profile}
                </Button>
              </Link>
            </div>
          ) : (
            <Link href="/login">
              <Button variant="primary" size="sm">
                {copy.nav.signIn}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
