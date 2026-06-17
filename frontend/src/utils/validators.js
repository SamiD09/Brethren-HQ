export const required = (msg = 'Required') => (value) =>
  !value || (typeof value === 'string' && !value.trim()) ? msg : null;

export const isValidUrl = (msg) => (value) => {
  if (!value) return null;
  try {
    new URL(value);
    return null;
  } catch {
    return msg || 'Invalid URL';
  }
};
