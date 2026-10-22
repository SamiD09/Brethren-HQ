'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  getTermsAcceptanceStatusAction,
  acceptTermsAction,
} from '@/server/actions/account';
import { CURRENT_TERMS_VERSION } from '@/lib/constants';

export function TermsReacceptGate() {
  const [needsAcceptance, setNeedsAcceptance] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    getTermsAcceptanceStatusAction()
      .then((status) => {
        if (mounted && status.needsAcceptance) {
          setNeedsAcceptance(true);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  if (!needsAcceptance) {
    return null;
  }

  async function handleAccept() {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await acceptTermsAction(CURRENT_TERMS_VERSION);
      if (res.success) {
        setNeedsAcceptance(false);
      } else {
        setError(res.error || 'Failed to record terms acceptance.');
      }
    } catch {
      setError('An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-gate-title"
    >
      <div className="w-full max-w-lg rounded-[6px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-2">
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--ember)]">
            Policy Update · Version {CURRENT_TERMS_VERSION}
          </span>
          <h2
            id="terms-gate-title"
            className="font-serif text-2xl font-semibold text-[var(--ink)] leading-snug"
          >
            Updated Terms of Use & Privacy Policy
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            We have updated our terms and privacy policy to version {CURRENT_TERMS_VERSION}. Please review the updated agreements before continuing to your profile and workspace.
          </p>
        </div>

        <div className="rounded-[4px] border border-[var(--line)] bg-[var(--paper)] p-4 space-y-2 text-xs font-sans text-[var(--muted)]">
          <p className="font-medium text-[var(--ink)]">Key principles of version {CURRENT_TERMS_VERSION}:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>
              <strong className="text-[var(--ink)]">100% Member Ownership:</strong> You retain complete ownership of all code, designs, and text catalogued.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Click-to-Load Privacy:</strong> Third-party embeds do not load cookies or code without your explicit click.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Member Rights:</strong> Self-service account deletion and complete machine-readable data export (JSON).
            </li>
          </ul>
        </div>

        <div className="text-xs font-sans text-[var(--muted)] space-y-1">
          <p>
            Please read the complete agreements:{' '}
            <Link
              href="/terms"
              target="_blank"
              className="text-[var(--ember)] underline hover:text-[var(--ink)]"
            >
              Terms of Use
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy"
              target="_blank"
              className="text-[var(--ember)] underline hover:text-[var(--ink)]"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        {error && (
          <p className="font-mono text-xs text-[var(--danger)]">{error}</p>
        )}

        <div className="pt-2">
          <Button
            type="button"
            variant="primary"
            size="md"
            className="w-full justify-center"
            onClick={handleAccept}
            disabled={isSubmitting}
            data-testid="accept-terms-button"
          >
            {isSubmitting ? 'Recording acceptance...' : `I agree to Terms & Privacy (v${CURRENT_TERMS_VERSION})`}
          </Button>
        </div>
      </div>
    </div>
  );
}
