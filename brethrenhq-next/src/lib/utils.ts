import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Deterministically pick an avatar background color from our approved pigment palette.
 */
export function getAvatarColor(identifier: string): string {
  const colors = [
    'bg-[#B8431F] text-[#F5F1E8]', // Ember
    'bg-[#2F4A3A] text-[#F5F1E8]', // Moss
    'bg-[#1C1A16] text-[#F5F1E8]', // Ink
    'bg-[#6B655A] text-[#F5F1E8]', // Stone
  ];
  let hash = 0;
  for (let i = 0; i < identifier.length; i++) {
    hash = (hash << 5) - hash + identifier.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

/**
 * Extract 1-2 initials from a display name or username.
 */
export function getInitials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
