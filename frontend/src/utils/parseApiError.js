/**
 * Extract readable error message from API error response.
 */
export function parseApiError(error) {
  if (!error) return 'An unexpected error occurred';
  const data = error.response?.data;
  if (!data) return error.message || 'An unexpected error occurred';
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.non_field_errors) {
    return Array.isArray(data.non_field_errors)
      ? data.non_field_errors.join(' ')
      : data.non_field_errors;
  }
  const messages = Object.values(data).flat();
  return messages.length > 0 ? messages.join(' ') : 'An unexpected error occurred';
}
