/**
 * Capitalize first letter of each word.
 */
export function titleCase(str) {
  if (!str) return '';
  return str.replace(/\b\w/g, (l) => l.toUpperCase());
}
