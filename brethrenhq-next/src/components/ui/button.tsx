import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', disabled, children, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-sans font-medium transition-colors duration-150 rounded-[4px] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer';

    const variants = {
      primary: 'bg-[var(--ember)] text-[#FBF9F3] hover:bg-[var(--ember-hover)] border border-transparent',
      secondary:
        'bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-hover)] border border-[var(--line)]',
      outline:
        'bg-transparent text-[var(--ink)] hover:bg-[var(--surface)] border border-[var(--line)]',
      ghost:
        'bg-transparent text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] border border-transparent',
      danger:
        'bg-[var(--danger)] text-white hover:opacity-90 border border-transparent',
    };

    const sizes = {
      sm: 'text-xs h-7 px-2.5 gap-1.5',
      md: 'text-sm h-9 px-3.5 gap-2',
      lg: 'text-base h-11 px-5 gap-2.5',
      icon: 'h-9 w-9 p-0',
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
