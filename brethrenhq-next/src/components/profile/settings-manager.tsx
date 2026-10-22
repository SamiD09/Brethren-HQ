'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { signOutAllSessionsAction, deleteAccountAction } from '@/server/actions/account';
import { signOut } from '@/lib/auth-client';
import { copy } from '@/lib/copy';

export function SettingsManager() {
  const router = useRouter();

  // Sign out all
  const [isSigningOutAll, setIsSigningOutAll] = React.useState(false);
  const [signOutMsg, setSignOutMsg] = React.useState<string | null>(null);

  // Delete account modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [confirmText, setConfirmText] = React.useState('');
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  const handleSignOutAll = async () => {
    setIsSigningOutAll(true);
    setSignOutMsg(null);
    try {
      const res = await signOutAllSessionsAction();
      if (!res.success) {
        setSignOutMsg(res.error || 'Failed to revoke sessions.');
        return;
      }
      setSignOutMsg('All active sessions have been revoked. Signing out...');
      setTimeout(async () => {
        await signOut();
        router.push('/login');
      }, 1500);
    } catch {
      setSignOutMsg('An unexpected error occurred.');
    } finally {
      setIsSigningOutAll(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE') return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await deleteAccountAction();
      if (!res.success) {
        setDeleteError(res.error || 'Failed to delete account.');
        return;
      }
      await signOut();
      router.push('/');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Session Security */}
      <section className="space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[var(--ink)] border-b border-[var(--line)] pb-2">
          Session & Device Security
        </h3>
        <p className="font-sans text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-xl">
          {copy.settings.logoutAllConfirm}
        </p>

        <div className="pt-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isSigningOutAll}
            onClick={handleSignOutAll}
            className="gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isSigningOutAll ? 'Revoking...' : copy.settings.logoutAllButton}</span>
          </Button>
        </div>

        {signOutMsg && (
          <p className="font-mono text-xs text-[var(--ember)]">{signOutMsg}</p>
        )}
      </section>

      {/* Danger Zone */}
      <section className="space-y-4 border-t border-[var(--danger)]/30 pt-6">
        <div className="flex items-center gap-2 text-[var(--danger)]">
          <AlertTriangle className="w-4 h-4" />
          <h3 className="font-serif text-lg font-semibold">{copy.settings.dangerSection}</h3>
        </div>

        <p className="font-sans text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-xl">
          {copy.settings.deleteAccountConfirm}
        </p>

        <div className="pt-1">
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => setIsDeleteModalOpen(true)}
            className="gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{copy.settings.deleteAccountButton}</span>
          </Button>
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      <Modal
        open={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setConfirmText('');
          setDeleteError(null);
        }}
        title="Permanently Delete Account?"
        description="This action is immediate and non-reversible. All your catalogued projects, profile history, and connected OAuth credentials will be purged."
      >
        <div className="space-y-4">
          <p className="font-mono text-xs text-[var(--danger)]">
            Type <strong>DELETE</strong> in all caps to confirm deletion:
          </p>

          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            className="w-full h-9 px-3 text-sm font-mono rounded-[4px] border border-[var(--danger)]/50 bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--danger)]"
          />

          {deleteError && (
            <p className="font-mono text-xs text-[var(--danger)]">{deleteError}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--line)]">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={confirmText !== 'DELETE' || isDeleting}
              onClick={handleDeleteAccount}
            >
              {isDeleting ? 'Deleting account...' : 'Permanently Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
