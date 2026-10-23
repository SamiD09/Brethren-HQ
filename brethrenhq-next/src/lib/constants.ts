export const SITE_NAME = 'BrethrenHQ';
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || 'https://brethrenhq.xyz';

export const CURRENT_TERMS_VERSION = '2.0';
export const TERMS_LAST_UPDATED = 'October 2026';
export const PRIVACY_LAST_UPDATED = 'October 2026';

export const PROJECT_TYPES = [
  { value: 'web', label: 'Web application' },
  { value: 'mobile', label: 'Mobile application' },
  { value: 'design', label: 'Design & UI prototype' },
  { value: 'api', label: 'API & backend service' },
  { value: 'cli', label: 'CLI tool' },
  { value: 'docs', label: 'Documentation & research' },
  { value: 'other', label: 'Other' },
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number]['value'];

export const PROJECT_SOURCES = ['manual', 'github', 'figma'] as const;
export type ProjectSource = (typeof PROJECT_SOURCES)[number];

export const MAX_BIO_LENGTH = 500;
export const MAX_ROLE_LENGTH = 100;
export const MAX_SKILLS = 20;
export const MAX_PROJECT_TITLE_LENGTH = 200;
export const MAX_PROJECT_DESCRIPTION_LENGTH = 1000;
export const MAX_PROJECT_TECHNOLOGIES = 30;

export const COLOR_TOKENS = {
  light: {
    paper: '#F5F1E8',
    surface: '#FBF9F3',
    surfaceHover: '#EDE7D9',
    ink: '#1C1A16',
    muted: '#6B655A',
    line: '#DDD6C6',
    ember: '#B8431F',
    emberHover: '#9C3717',
    emberSubtle: '#F5EBE6',
    moss: '#2F4A3A',
    mossSubtle: '#EBF1ED',
    danger: '#A62B2B',
  },
  dark: {
    paper: '#141310',
    surface: '#1C1A16',
    surfaceHover: '#26231E',
    ink: '#EDE8DC',
    muted: '#9A9384',
    line: '#2E2B25',
    ember: '#E0663C',
    emberHover: '#EC7A53',
    emberSubtle: '#2A1B16',
    moss: '#7FA68C',
    mossSubtle: '#1A251F',
    danger: '#E55656',
  },
} as const;
