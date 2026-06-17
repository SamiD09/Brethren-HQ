/**
 * Get display name from a profile, user data, or name fields.
 * Consistent across all components.
 */
export function getDisplayName(profileOrUser, firstName, lastName) {
  if (profileOrUser) {
    if (profileOrUser.display_name) return profileOrUser.display_name;
    const user = profileOrUser.user || profileOrUser;
    if (user.first_name || user.last_name) {
      return `${user.first_name || ''} ${user.last_name || ''}`.trim();
    }
    return user.username || 'Unknown';
  }
  if (firstName || lastName) {
    return `${firstName || ''} ${lastName || ''}`.trim();
  }
  return 'Unknown';
}
