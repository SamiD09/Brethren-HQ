export const required = (msg = 'Required') => (value) =>
  !value || (typeof value === 'string' && !value.trim()) ? msg : null;

export const minLength = (min, msg) => (value) =>
  value && value.length < min ? (msg || `Must be at least ${min} characters`) : null;

export const maxLength = (max, msg) => (value) =>
  value && value.length > max ? (msg || `Must be at most ${max} characters`) : null;

export const isValidUrl = (msg) => (value) => {
  if (!value) return null;
  try {
    new URL(value);
    return null;
  } catch {
    return msg || 'Invalid URL';
  }
};

export const isValidEmail = (msg) => (value) => {
  if (!value) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : (msg || 'Invalid email');
};

export const maxItems = (max, msg) => (value) => {
  if (!value) return null;
  const count = value.split(',').filter(Boolean).length;
  return count > max ? (msg || `Maximum ${max} items`) : null;
};
