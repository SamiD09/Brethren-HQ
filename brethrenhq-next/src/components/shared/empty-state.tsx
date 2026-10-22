import * as React from 'react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action, className, ...props }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'rounded-[6px] border border-dashed border-[var(--line)] bg-[var(--surface)]/50 p-8 text-center space-y-3',
        className,
      )}
      {...props}
    >
      <h4 className="font-serif text-lg font-medium text-[var(--ink)]">{title}</h4>
      {description && (
        <p className="text-sm text-[var(--muted)] max-w-sm mx-auto leading-relaxed">{description}</p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
