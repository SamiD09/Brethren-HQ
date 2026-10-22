'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Download, Check, Lock, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GithubIcon } from '@/components/shared/icons';
import { signIn } from '@/lib/auth-client';
import {
  getGitHubStatusAction,
  importGitHubRepoAction,
  disconnectGitHubAction,
  GitHubStatusResult,
  GitHubRepository,
} from '@/server/actions/github';

interface GitHubManagerProps {
  initialStatus?: GitHubStatusResult;
}

export function GitHubManager({ initialStatus }: GitHubManagerProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState<GitHubStatusResult | null>(initialStatus || null);
  const [loading, setLoading] = React.useState(!initialStatus);
  const [importingId, setImportingId] = React.useState<number | null>(null);
  const [importedIds, setImportedIds] = React.useState<number[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const loadStatus = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getGitHubStatusAction();
      if (res.success && res.data) {
        setStatus(res.data);
      } else {
        setError(res.error || 'Failed to load GitHub status.');
      }
    } catch {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleImport = async (repo: GitHubRepository) => {
    setImportingId(repo.id);
    setError(null);
    try {
      const res = await importGitHubRepoAction({
        repoId: repo.id,
        repoName: repo.name,
        repoUrl: repo.htmlUrl,
        title: repo.name,
        description: repo.description || '',
        demoUrl: repo.homepage || undefined,
        technologies: [repo.language, ...(repo.topics || [])].filter((t): t is string => Boolean(t)),
        isPublic: !repo.isPrivate,
      });

      if (!res.success) {
        setError(res.error || 'Failed to import repository.');
        return;
      }

      setImportedIds((prev) => [...prev, repo.id]);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error importing repository.');
    } finally {
      setImportingId(null);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Disconnect your GitHub account from BrethrenHQ?')) return;
    try {
      await disconnectGitHubAction();
      setStatus({ connected: false });
    } catch {
      alert('Failed to disconnect.');
    }
  };

  const handleConnect = async () => {
    await signIn.social({ provider: 'github' });
  };

  if (loading && !status) {
    return <div className="font-mono text-xs text-[var(--muted)]">Checking GitHub status...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
        <div>
          <h3 className="font-serif text-xl font-semibold text-[var(--ink)]">
            GitHub Repositories
          </h3>
          <p className="font-sans text-xs text-[var(--muted)]">
            Import open code, libraries, and tools directly into the collective directory.
          </p>
        </div>

        {status?.connected && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={loadStatus} className="gap-1">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisconnect}
              className="text-[var(--danger)] hover:border-[var(--danger)]"
            >
              Disconnect
            </Button>
          </div>
        )}
      </div>

      {error && <p className="font-mono text-xs text-[var(--danger)]">{error}</p>}

      {!status?.connected ? (
        <div className="rounded-[6px] border border-dashed border-[var(--line)] p-8 text-center bg-[var(--surface)]/40 space-y-3">
          <div className="w-10 h-10 rounded-full border border-[var(--line)] bg-[var(--paper)] mx-auto flex items-center justify-center">
            <GithubIcon className="w-5 h-5 text-[var(--ink)]" />
          </div>
          <p className="font-serif text-base text-[var(--ink)]">Connect your GitHub account</p>
          <p className="font-sans text-xs text-[var(--muted)] max-w-sm mx-auto">
            Link your GitHub account to easily catalogue repositories without manual data entry.
          </p>
          <Button type="button" variant="primary" size="sm" onClick={handleConnect} className="gap-2">
            <GithubIcon className="w-3.5 h-3.5" />
            <span>Link GitHub Account</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {(status.repos || []).map((repo) => {
              const isImported = importedIds.includes(repo.id);
              const isImporting = importingId === repo.id;

              return (
                <div
                  key={repo.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)]"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif text-base font-medium text-[var(--ink)]">
                        {repo.name}
                      </h4>
                      {repo.isPrivate ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--muted)] border border-[var(--line)] px-1.5 py-0.5 rounded">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Private</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--moss)] border border-[var(--moss)]/30 px-1.5 py-0.5 rounded bg-[var(--moss-subtle)]">
                          <Globe className="w-2.5 h-2.5" />
                          <span>Public</span>
                        </span>
                      )}
                      {repo.language && (
                        <Badge variant="muted" className="text-[10px]">
                          {repo.language}
                        </Badge>
                      )}
                    </div>

                    {repo.description && (
                      <p className="font-sans text-xs text-[var(--muted)] line-clamp-1 max-w-md">
                        {repo.description}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {isImported ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--moss)] px-2 py-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Catalogued</span>
                      </span>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isImporting}
                        onClick={() => handleImport(repo)}
                        className="gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isImporting ? 'Importing...' : 'Add to workshop'}</span>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
