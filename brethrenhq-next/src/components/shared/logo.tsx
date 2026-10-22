import React from 'react';
import Link from 'next/link';

interface LogoProps {
  compact?: boolean;
  className?: string;
  href?: string;
}

export function Logo({ compact = false, className = '', href = '/' }: LogoProps) {
  const content = compact ? (
    <span className={`inline-flex items-center justify-center w-8 h-8 rounded bg-[var(--surface)] border border-[var(--line)] text-[var(--ink)] font-mono font-bold text-sm select-none ${className}`}>
      <span className="font-serif text-base italic font-bold">b</span>
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--ember)] ml-0.5"></span>
    </span>
  ) : (
    <span className={`inline-flex items-baseline gap-1 select-none ${className}`}>
      <span className="font-serif text-2xl font-semibold tracking-tight text-[var(--ink)] lowercase">
        brethren
      </span>
      <span className="font-mono text-xs font-medium text-[var(--muted)] tracking-wider">
        hq
      </span>
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--ember)] mb-1"></span>
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center hover:opacity-90 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
}
