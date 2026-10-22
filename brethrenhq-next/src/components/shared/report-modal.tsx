'use client';

import * as React from 'react';
import { Flag } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { reportContentAction } from '@/server/actions/report';

interface ReportModalProps {
  targetType: 'project' | 'profile';
  targetId: string;
  targetTitle: string;
}

export function ReportModal({ targetType, targetId, targetTitle }: ReportModalProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [reason, setReason] = React.useState<'copyright' | 'malware' | 'harassment' | 'spam' | 'other'>('copyright');
  const [details, setDetails] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const res = await reportContentAction({
        targetType,
        targetId,
        reason,
        details,
      });

      if (res.success) {
        setStatusMessage(res.message || 'Report submitted successfully.');
        setTimeout(() => {
          setIsOpen(false);
          setStatusMessage(null);
          setDetails('');
        }, 2000);
      } else {
        setErrorMessage(res.error || 'Could not submit report.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1 font-mono text-xs text-[var(--muted)] hover:text-[var(--danger)] transition-colors cursor-pointer"
        aria-label={`Report this ${targetType}`}
      >
        <Flag className="w-3 h-3" />
        <span>Report</span>
      </button>

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Report content"
        description={`Submit a report for "${targetTitle}" to the collective administrators.`}
      >
        {statusMessage ? (
          <div className="py-6 text-center space-y-2">
            <p className="font-sans text-sm text-[var(--ink)] font-medium">
              {statusMessage}
            </p>
            <p className="font-mono text-xs text-[var(--muted)]">
              This window will close automatically.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {errorMessage && (
              <div className="p-3 rounded-[4px] border border-[var(--danger)]/30 bg-[var(--danger)]/10 text-xs text-[var(--danger)]">
                {errorMessage}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--muted)] block">
                Reason for report
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as 'copyright' | 'malware' | 'harassment' | 'spam' | 'other')}
                className="w-full rounded-[4px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--ember)]"
              >
                <option value="copyright">Copyright or Intellectual Property infringement</option>
                <option value="malware">Malware, security vulnerability, or secret leakage</option>
                <option value="harassment">Harassment, hate speech, or offensive conduct</option>
                <option value="spam">Spam, advertising, or automated generation</option>
                <option value="other">Other violation of workshop guidelines</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--muted)] block">
                Additional details (optional)
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="Describe why this content violates community guidelines or copyright..."
                className="w-full rounded-[4px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--ember)] leading-relaxed resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--line)]">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit report'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
