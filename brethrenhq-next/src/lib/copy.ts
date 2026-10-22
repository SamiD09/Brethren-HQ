/**
 * BrethrenHQ Centralized Copy
 *
 * Rules:
 * - Plain words, short sentences, specific nouns, active voice.
 * - No marketing hype, exclamation marks, emoji, or title-casing.
 * - Honest, literal descriptions of action and state.
 */

export const copy = {
  brand: {
    name: 'brethren',
    suffix: 'hq',
    tagline: 'A private workshop and ledger for software developers and product designers.',
    description: 'An invite-only collective for trusted engineers and designers to share work, code, and prototypes.',
  },
  nav: {
    projects: 'Projects',
    brothers: 'Brothers',
    signIn: 'Sign in',
    signOut: 'Sign out',
    profile: 'Profile',
    admin: 'Admin',
    settings: 'Settings',
  },
  home: {
    heroHeading: 'A private workshop for the builders we trust.',
    heroSubheading: 'We build software, design systems, and tools. This is our shared notebook and showcase.',
    exploreProjects: 'Browse projects',
    meetBrothers: 'View member directory',
    recentWorkHeading: 'Recent work from the shop',
    recentWorkSubheading: 'Live projects, open code, and prototypes from our members.',
    viewAllProjects: 'All projects',
    principlesHeading: 'How we work',
    principles: [
      {
        title: 'Craft before noise',
        body: 'We value working software and clear interfaces over hype, buzzwords, and vanity metrics.',
      },
      {
        title: 'Curated by trust',
        body: 'Membership is invite-only. Every member is vouched for by an active Brother before joining.',
      },
      {
        title: 'Open within the circle',
        body: 'We share works in progress, design files, and experiments with each other before the rest of the world sees them.',
      },
    ],
  },
  auth: {
    signInHeading: 'Sign in to BrethrenHQ',
    signInSubheading: 'Sign-in is limited to authorized members on the invite whitelist.',
    githubButton: 'Continue with GitHub',
    googleButton: 'Continue with Google',
    figmaButton: 'Continue with Figma',
    orDivider: 'or with email and password',
    emailLabel: 'Email address',
    passwordLabel: 'Password',
    submitSignIn: 'Sign in',
    notWhitelistedNotice: 'Not a member yet? Ask an active Brother to vouch for you.',
    accessDeniedHeading: 'This email is not on the member list',
    accessDeniedBody: 'BrethrenHQ is a private workshop for vetted engineers and designers. Your email has not been added to our whitelist.',
    accessDeniedAction: 'Ask an active Brother to add you, or try signing in with a different account.',
    returnHome: 'Return to home',
  },
  brothers: {
    title: 'Directory of Brothers',
    description: 'Active members of the BrethrenHQ collective.',
    searchPlaceholder: 'Search by name, role, or skill...',
    tableColumns: {
      member: 'Member',
      role: 'Role',
      skills: 'Skills',
      location: 'Location',
      links: 'Profiles',
    },
    emptySearch: 'No members match that search query.',
    clearSearch: 'Clear search',
    paginationPrev: 'Previous',
    paginationNext: 'Next',
  },
  projects: {
    title: 'Projects & Prototypes',
    description: 'Applications, tools, libraries, and design files built by Brothers.',
    searchPlaceholder: 'Search projects by title, description, or tech...',
    filterAllTypes: 'All types',
    emptySearch: 'No projects found matching your criteria.',
    emptyList: 'No projects added yet.',
    viewCode: 'Repository',
    viewDemo: 'Open live site',
    viewFigma: 'Open in Figma',
    typeTags: {
      web: 'Web',
      mobile: 'Mobile',
      design: 'Design',
      api: 'API',
      cli: 'CLI',
      docs: 'Docs',
      other: 'Project',
    },
  },
  projectDetail: {
    backToProjects: 'Back to projects',
    builtBy: 'Built by',
    sourceCode: 'Source code',
    livePreview: 'Live preview',
    openNewTab: 'Open live site in new tab',
    embedBlocked: 'This website restricts embedded previews. Open it directly to explore.',
    technologiesUsed: 'Technologies',
    detailsHeading: 'About this project',
    deleteConfirmTitle: 'Delete project',
    deleteConfirmBody: 'This action is permanent and cannot be undone.',
    deleteButton: 'Delete project',
    editButton: 'Edit project',
  },
  profile: {
    editProfile: 'Edit profile',
    addProject: 'Add project',
    projectsTab: 'Projects',
    aboutTab: 'About',
    settingsTab: 'Settings',
    locationNotSpecified: 'Location not specified',
    privateBadge: 'Private profile',
    privateNotice: 'Your profile is currently hidden from public visitors.',
    noProjectsYet: 'No projects added yet. Add your first project to share your work.',
    addFirstProject: 'Add your first project',
  },
  forms: {
    displayName: 'Display name',
    roleTitle: 'Role or title',
    bio: 'Bio',
    bioHelp: 'Max 500 characters. Keep it plain and specific.',
    skills: 'Skills',
    skillsHelp: 'Separate with commas. Up to 20 skills.',
    location: 'Location',
    locationHelp: 'City, Country or Remote.',
    saveChanges: 'Save changes',
    cancel: 'Cancel',
    uploadAvatar: 'Upload avatar',
    cropAvatar: 'Adjust crop',
    projectTitle: 'Project title',
    projectType: 'Project type',
    projectSource: 'Source',
    projectDescription: 'Description',
    projectRepoUrl: 'Repository URL',
    projectDemoUrl: 'Live demo URL',
    projectTech: 'Technologies',
    projectTechHelp: 'Comma-separated (e.g. Next.js, Postgres, Tailwind)',
    visibilityPublic: 'Public (visible in directory)',
    visibilityPrivate: 'Private (visible only to you and admins)',
  },
  settings: {
    title: 'Account settings',
    profileSection: 'Profile details',
    privacySection: 'Privacy & visibility',
    privacyHelp: 'Choose which contact information is visible to visitors who view your public profile.',
    connectorsSection: 'Connected accounts',
    connectorsHelp: 'Link external services to import repos and Figma designs.',
    dangerSection: 'Danger zone',
    logoutAllButton: 'Sign out of all devices',
    logoutAllConfirm: 'This will revoke all active sessions across your computers and mobile devices.',
    deleteAccountButton: 'Delete account',
    deleteAccountConfirm: 'Permanently deletes your profile, projects, stored credentials, and uploads. This cannot be undone.',
  },
  admin: {
    title: 'Workshop administration',
    whitelistTab: 'Invite whitelist',
    membersTab: 'Members',
    projectsTab: 'Projects moderation',
    auditTab: 'Audit log',
    addInviteHeading: 'Authorize an email',
    singleEmailLabel: 'Email address',
    notesLabel: 'Vouched by / Notes',
    addInviteButton: 'Add to whitelist',
    bulkInviteHeading: 'Bulk authorize',
    bulkPlaceholder: 'Paste email addresses (one per line or comma-separated)',
    bulkButton: 'Add all to whitelist',
    revokeButton: 'Revoke invite',
    statusActive: 'Active',
    statusPending: 'Pending',
    statusRevoked: 'Revoked',
  },
  errors: {
    generic: 'An unexpected error occurred. Please try again.',
    unauthorized: 'You must be signed in to perform this action.',
    forbidden: 'You do not have permission to perform this action.',
    notFound: 'The requested resource was not found.',
    rateLimited: 'Too many requests. Please wait a moment and try again.',
    invalidUrl: 'Please provide a valid HTTPS URL.',
    ssrfBlocked: 'That address cannot be fetched for security reasons.',
  },
  authErrors: {
    UNAUTHORIZED_EMAIL: 'This email is not on our member whitelist. BrethrenHQ is an invite-only collective for trusted engineers and designers.',
    USER_REVOKED: 'Your member invite has been revoked by collective administrators.',
    ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER: 'This social account is already linked to another member profile.',
    EMAIL_DOES_NOT_MATCH: 'The email returned by your login provider does not match your existing BrethrenHQ account.',
    UNABLE_TO_LINK_ACCOUNT: 'Could not link this login provider. Please sign in with your original sign-in method.',
    ACCESS_DENIED: 'Sign-in was cancelled or access was denied by the identity provider.',
    OAUTH_CALLBACK_ERROR: 'Could not complete authentication with the provider. Please verify your email is confirmed with them and try again.',
    INVALID_STATE: 'The sign-in request expired or state was mismatched. Please try again.',
    INVALID_EMAIL_OR_PASSWORD: 'The email address or password you entered is incorrect.',
    MISSING_PROVIDER_CONFIG: 'OAuth credentials for this provider are not configured on this server.',
    GENERIC: 'Could not complete sign in. Please try again or contact a collective administrator.',
  },
  empty: {
    noProjects: 'No projects found.',
    noMembers: 'No members found.',
    noInvites: 'No invites issued yet.',
    noAuditLogs: 'No audit logs recorded yet.',
  },
  footer: {
    builtForBrothers: 'BrethrenHQ is a private collective archive.',
    privacy: 'Privacy',
    terms: 'Terms',
    rules: 'Rules',
    copyright: 'Copyright',
    cookies: 'Cookies & storage',
    accessibility: 'Accessibility',
    security: 'Security',
    allRightsReserved: 'All member rights reserved.',
  },
} as const;

export function getAuthErrorMessage(code?: string | null): string {
  if (!code) return copy.authErrors.GENERIC;
  const upper = code.toUpperCase();
  if (upper.includes('UNAUTHORIZED_EMAIL')) return copy.authErrors.UNAUTHORIZED_EMAIL;
  if (upper.includes('REVOKED')) return copy.authErrors.USER_REVOKED;
  if (upper.includes('ALREADY_LINKED')) return copy.authErrors.ACCOUNT_ALREADY_LINKED_TO_DIFFERENT_USER;
  if (upper.includes('EMAIL_DOES_NOT_MATCH')) return copy.authErrors.EMAIL_DOES_NOT_MATCH;
  if (upper.includes('UNABLE_TO_LINK')) return copy.authErrors.UNABLE_TO_LINK_ACCOUNT;
  if (upper.includes('ACCESS_DENIED') || upper.includes('CANCELLED')) return copy.authErrors.ACCESS_DENIED;
  if (upper.includes('STATE') || upper.includes('EXPIRED')) return copy.authErrors.INVALID_STATE;
  if (upper.includes('INVALID_EMAIL_OR_PASSWORD') || upper.includes('CREDENTIALS')) return copy.authErrors.INVALID_EMAIL_OR_PASSWORD;
  if (upper.includes('OAUTH') || upper.includes('CALLBACK')) return copy.authErrors.OAUTH_CALLBACK_ERROR;
  if (upper.includes('CONFIG') || upper.includes('CLIENT_ID')) return copy.authErrors.MISSING_PROVIDER_CONFIG;
  return copy.authErrors.GENERIC;
}

