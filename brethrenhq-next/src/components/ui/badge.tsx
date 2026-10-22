import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'ember' | 'moss' | 'muted' | 'outline';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default:
      'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)]',
    ember:
      'bg-[var(--ember-subtle)] text-[var(--ember)] border-[var(--ember)]/30',
    moss:
      'bg-[var(--moss-subtle)] text-[var(--moss)] border-[var(--moss)]/30',
    muted:
      'bg-[var(--paper)] text-[var(--muted)] border-[var(--line)]',
    outline:
      'bg-transparent text-[var(--ink)] border-[var(--line)]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-xs font-mono font-medium tracking-wide select-none',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
