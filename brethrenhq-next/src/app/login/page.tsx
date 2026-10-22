'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardDescription, CardContent } from '@/components/ui/card';
import { copy, getAuthErrorMessage } from '@/lib/copy';
import { signIn } from '@/lib/auth-client';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get('error');

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const displayedError = error || (urlError ? getAuthErrorMessage(urlError) : null);

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await signIn.email({
        email,
        password,
      });

      if (res.error) {
        if (res.error.message?.includes('UNAUTHORIZED_EMAIL')) {
          router.push(`/access-denied?email=${encodeURIComponent(email)}&reason=not_whitelisted`);
          return;
        }
        setError(res.error.message ? getAuthErrorMessage(res.error.message) : copy.errors.generic);
      } else {
        router.push('/profile/edit');
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : '';
      if (errMsg.includes('UNAUTHORIZED_EMAIL')) {
        router.push(`/access-denied?email=${encodeURIComponent(email)}&reason=not_whitelisted`);
      } else {
        setError(getAuthErrorMessage(errMsg));
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOAuth(provider: 'github' | 'google' | 'figma') {
    setIsLoading(true);
    setError(null);
    try {
      if (provider === 'figma') {
        setError('Figma sign-in is reserved for connecting design assets in profile settings.');
        setIsLoading(false);
        return;
      }
      await signIn.social({
        provider,
        callbackURL: '/profile/edit',
        errorCallbackURL: '/login',
        newUserCallbackURL: '/profile/edit',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(getAuthErrorMessage(msg || 'OAUTH_CALLBACK_ERROR'));
      setIsLoading(false);
    }
  }

  const isUnauthorizedError =
    urlError?.includes('UNAUTHORIZED_EMAIL') || displayedError?.includes('member whitelist');

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-16">
      <Card>
        <CardHeader className="text-center">
          <h1 className="font-serif text-2xl font-semibold leading-tight text-[var(--ink)]">
            {copy.auth.signInHeading}
          </h1>
          <CardDescription>{copy.auth.signInSubheading}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {displayedError && (
            <div className="rounded-[4px] border border-[var(--danger)]/30 bg-[var(--danger)]/10 p-3.5 text-xs text-[var(--danger)] space-y-2">
              <p className="leading-relaxed font-sans">{displayedError}</p>
              {isUnauthorizedError && (
                <div className="pt-1">
                  <Link
                    href={`/access-denied?reason=not_whitelisted`}
                    className="font-medium underline hover:text-[var(--ink)] transition-colors"
                  >
                    View whitelist requirements &rarr;
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Social OAuth Providers */}
          <div className="space-y-2.5">
            <Button
              variant="outline"
              size="md"
              className="w-full justify-center"
              onClick={() => handleOAuth('github')}
              disabled={isLoading}
            >
              {copy.auth.githubButton}
            </Button>
            <Button
              variant="outline"
              size="md"
              className="w-full justify-center"
              onClick={() => handleOAuth('google')}
              disabled={isLoading}
            >
              {copy.auth.googleButton}
            </Button>
            <Button
              variant="outline"
              size="md"
              className="w-full justify-center"
              onClick={() => handleOAuth('figma')}
              disabled={isLoading}
            >
              {copy.auth.figmaButton}
            </Button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-[var(--line)] w-full" />
            <span className="bg-[var(--surface)] px-3 text-[11px] font-mono uppercase text-[var(--muted)] shrink-0">
              {copy.auth.orDivider}
            </span>
            <div className="border-t border-[var(--line)] w-full" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <Input
              label={copy.auth.emailLabel}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="brother@example.com"
              required
              disabled={isLoading}
            />
            <Input
              label={copy.auth.passwordLabel}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={isLoading}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : copy.auth.submitSignIn}
            </Button>
          </form>

          <div className="space-y-2.5 pt-2 text-center text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--line)]/60">
            <p>
              By continuing you agree to the{' '}
              <Link href="/terms" className="text-[var(--ink)] underline hover:text-[var(--ember)]">
                Terms of Use
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="text-[var(--ink)] underline hover:text-[var(--ember)]">
                Privacy Policy
              </Link>
              .
            </p>
            <p className="font-mono text-[11px] text-[var(--muted)]">
              Signing in keeps you signed in on this device for 7 days.
            </p>
            <p className="text-[11px] text-[var(--muted)]">
              {copy.auth.notWhitelistedNotice}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-16 text-center text-xs text-[var(--muted)]">
          Loading sign-in...
        </div>
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}
