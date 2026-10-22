'use client';

import * as React from 'react';
import Image from 'next/image';
import { cn, getAvatarColor, getInitials } from '@/lib/utils';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Avatar({ src, name, size = 'md', className, ...props }: AvatarProps) {
  const [imageError, setImageError] = React.useState(false);

  const sizeClasses = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-11 h-11 text-sm',
    xl: 'w-16 h-16 text-base',
  };

  const pixelDimensions = {
    sm: 24,
    md: 32,
    lg: 44,
    xl: 64,
  };

  const initials = getInitials(name);
  const colorClass = getAvatarColor(name);

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-[4px] border border-[var(--line)] overflow-hidden font-mono font-medium select-none',
        sizeClasses[size],
        colorClass,
        className,
      )}
      {...props}
    >
      {src && !imageError ? (
        <Image
          src={src}
          alt={name}
          width={pixelDimensions[size]}
          height={pixelDimensions[size]}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
          unoptimized={src.startsWith('data:')}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
