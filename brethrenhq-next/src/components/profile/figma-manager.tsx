'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Download, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FigmaIcon } from '@/components/shared/icons';
import {
  getFigmaStatusAction,
  validateFigmaUrlAction,
  importFigmaProjectAction,
  disconnectFigmaAction,
  FigmaStatusResult,
  ValidatedFigmaFileResult,
} from '@/server/actions/figma';

interface FigmaManagerProps {
  initialStatus?: FigmaStatusResult;
}

export function FigmaManager({ initialStatus }: FigmaManagerProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState<FigmaStatusResult | null>(initialStatus || null);
  const [loading, setLoading] = React.useState(!initialStatus);
  const [error, setError] = React.useState<string | null>(null);

  // Validation & Import state
  const [figmaUrl, setFigmaUrl] = React.useState('');
  const [isValidating, setIsValidating] = React.useState(false);
  const [validatedData, setValidatedData] = React.useState<ValidatedFigmaFileResult | null>(null);
  const [selectedFrameId, setSelectedFrameId] = React.useState<string>('');
  const [isImporting, setIsImporting] = React.useState(false);
  const [importSuccess, setImportSuccess] = React.useState(false);

  const loadStatus = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getFigmaStatusAction();
      if (res.success && res.data) {
        setStatus(res.data);
      } else {
        setError(res.error || 'Failed to check Figma status.');
      }
    } catch {
      setError('An error occurred checking Figma status.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleValidateUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!figmaUrl.trim()) return;

    setIsValidating(true);
    setError(null);
    setValidatedData(null);
    setImportSuccess(false);

    try {
      const res = await validateFigmaUrlAction(figmaUrl.trim());
      if (!res.success || !res.data) {
        setError(res.error || 'Failed to validate Figma URL.');
        return;
      }

      setValidatedData(res.data);
      if (res.data.frames.length > 0) {
        setSelectedFrameId(res.data.frames[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Validation failed.');
    } finally {
      setIsValidating(false);
    }
  };

  const handleImportProject = async () => {
    if (!validatedData) return;
    setIsImporting(true);
    setError(null);

    try {
      const res = await importFigmaProjectAction({
        fileKey: validatedData.fileKey,
        figmaUrl: figmaUrl.trim(),
        title: validatedData.fileName,
        description: `Figma design system and interface file.`,
        technologies: ['Figma', 'Design System'],
        selectedFrameId: selectedFrameId || undefined,
        isPublic: true,
      });

      if (!res.success) {
        setError(res.error || 'Failed to import Figma project.');
        return;
      }

      setImportSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error importing file.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Disconnect your Figma account from BrethrenHQ?')) return;
    try {
      await disconnectFigmaAction();
      setStatus({ connected: false });
      setValidatedData(null);
    } catch {
      alert('Failed to disconnect Figma.');
    }
  };

  if (loading && !status) {
    return <div className="font-mono text-xs text-[var(--muted)]">Checking Figma connection...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
        <div>
          <h3 className="font-serif text-xl font-semibold text-[var(--ink)]">
            Figma Integration
          </h3>
          <p className="font-sans text-xs text-[var(--muted)]">
            Connect Figma to validate design files, export frame thumbnails, and feature boards.
          </p>
        </div>

        {status?.connected && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={loadStatus} className="gap-1">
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
            <FigmaIcon className="w-5 h-5 text-[var(--ember)]" />
          </div>
          <p className="font-serif text-base text-[var(--ink)]">Connect your Figma account</p>
          <p className="font-sans text-xs text-[var(--muted)] max-w-sm mx-auto">
            Authorize BrethrenHQ to inspect your Figma files and export high-resolution frame previews.
          </p>
          <a href="/api/integrations/figma/connect">
            <Button variant="primary" size="sm" className="gap-2">
              <FigmaIcon className="w-3.5 h-3.5" />
              <span>Connect with Figma</span>
            </Button>
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-3.5 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] font-mono text-xs text-[var(--ink)]">
            <span className="w-2 h-2 rounded-full bg-[var(--moss)]" />
            <span>Connected as</span>
            <strong>{status.figmaHandle || status.figmaEmail || 'Figma Member'}</strong>
          </div>

          {/* URL Inspector Form */}
          <form onSubmit={handleValidateUrl} className="space-y-3">
            <div className="flex gap-2">
              <Input
                label="Paste Figma Design or File URL"
                value={figmaUrl}
                onChange={(e) => setFigmaUrl(e.target.value)}
                placeholder="https://www.figma.com/design/abc123xyz/Design-System"
                className="flex-1"
                required
              />
              <div className="self-end">
                <Button type="submit" variant="secondary" size="md" disabled={isValidating}>
                  {isValidating ? 'Validating...' : 'Inspect file'}
                </Button>
              </div>
            </div>
          </form>

          {/* Validated File Card */}
          {validatedData && (
            <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-serif text-lg font-medium text-[var(--ink)]">
                    {validatedData.fileName}
                  </h4>
                  <span className="font-mono text-xs text-[var(--muted)]">
                    File key: {validatedData.fileKey}
                  </span>
                </div>
                <a
                  href={figmaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs text-[var(--ember)] hover:underline inline-flex items-center gap-1"
                >
                  <span>Open</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {validatedData.thumbnailUrl && (
                <div className="relative aspect-[16/9] w-full max-w-sm rounded-[4px] overflow-hidden border border-[var(--line)] bg-[var(--paper)]">
                  <Image
                    src={validatedData.thumbnailUrl}
                    alt={validatedData.fileName}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Frame selection */}
              {validatedData.frames.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                    Select showcase frame (for thumbnail rendering)
                  </label>
                  <select
                    value={selectedFrameId}
                    onChange={(e) => setSelectedFrameId(e.target.value)}
                    className="w-full h-9 px-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--ember)]"
                  >
                    {validatedData.frames.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.id})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                {importSuccess ? (
                  <span className="font-mono text-xs text-[var(--moss)] inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>Project successfully added to the collective archive!</span>
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={isImporting}
                    onClick={handleImportProject}
                    className="gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isImporting ? 'Importing...' : 'Add to workshop catalogue'}</span>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
