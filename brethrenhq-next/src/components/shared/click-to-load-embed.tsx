'use client';

import * as React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ClickToLoadEmbedProps {
  src: string;
  title: string;
  openUrl: string;
  providerName?: string;
  aspectRatioClass?: string;
}

export function ClickToLoadEmbed({
  src,
  title,
  openUrl,
  providerName = 'external site',
  aspectRatioClass = 'aspect-[16/10]',
}: ClickToLoadEmbedProps) {
  const [isLoaded, setIsLoaded] = React.useState(false);

  return (
    <div className="rounded-[6px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
      {!isLoaded ? (
        <div
          className={`relative ${aspectRatioClass} w-full flex flex-col items-center justify-center p-6 text-center bg-[var(--paper)]/50 space-y-4`}
          data-testid="click-to-load-placeholder"
        >
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] text-xs font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--ember)]" />
            <span>Third-party preview</span>
          </div>

          <div className="max-w-md space-y-1.5">
            <p className="font-serif text-lg font-medium text-[var(--ink)]">
              Interactive preview from {providerName}
            </p>
            <p className="font-sans text-xs text-[var(--muted)] leading-relaxed">
              This loads a page from another site, which may set its own cookies.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsLoaded(true)}
              data-testid="load-preview-button"
            >
              Load preview
            </Button>
            <a
              href={openUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-mono text-[var(--muted)] hover:text-[var(--ink)] underline transition-colors"
            >
              <span>Open in new tab</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-0" data-testid="click-to-load-mounted">
          <div className={`relative ${aspectRatioClass} w-full bg-[var(--paper)]`}>
            <iframe
              src={src}
              className="w-full h-full border-0"
              allowFullScreen
              sandbox="allow-scripts allow-same-origin allow-presentation"
              title={title}
            />
          </div>
          <div className="p-3 border-t border-[var(--line)] bg-[var(--paper)]/60 flex items-center justify-between text-xs font-mono text-[var(--muted)]">
            <span>Embedded {providerName} preview</span>
            <a
              href={openUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--ember)] hover:underline inline-flex items-center gap-1"
            >
              <span>Open directly in new tab</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
