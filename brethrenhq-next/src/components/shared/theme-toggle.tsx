'use client';

import * as React from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';
import { useTheme } from './theme-provider';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="inline-flex items-center rounded-[4px] border border-[var(--line)] bg-[var(--surface)] p-0.5 gap-0.5">
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-label="Light theme"
        className={`p-1 rounded-[3px] transition-colors cursor-pointer ${
          theme === 'light'
            ? 'bg-[var(--surface-hover)] text-[var(--ink)]'
            : 'text-[var(--muted)] hover:text-[var(--ink)]'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-label="Dark theme"
        className={`p-1 rounded-[3px] transition-colors cursor-pointer ${
          theme === 'dark'
            ? 'bg-[var(--surface-hover)] text-[var(--ink)]'
            : 'text-[var(--muted)] hover:text-[var(--ink)]'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setTheme('system')}
        aria-label="System theme"
        className={`p-1 rounded-[3px] transition-colors cursor-pointer ${
          theme === 'system'
            ? 'bg-[var(--surface-hover)] text-[var(--ink)]'
            : 'text-[var(--muted)] hover:text-[var(--ink)]'
        }`}
      >
        <Laptop className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
