export const BADGE_MAP = {
  github: 'text-brand-400 bg-brand-500/10',
  figma: 'text-purple-400 bg-purple-500/10',
  web: 'text-sky-400 bg-sky-500/10',
  mobile: 'text-emerald-400 bg-emerald-500/10',
  api: 'text-amber-400 bg-amber-500/10',
  cli: 'text-slate-400 bg-slate-500/10',
  design: 'text-pink-400 bg-pink-500/10',
  docs: 'text-cyan-400 bg-cyan-500/10',
  other: 'text-slate-400 bg-slate-500/10',
};

export const BADGE_LABEL = {
  github: 'GitHub', figma: 'Figma', web: 'Web App',
  mobile: 'Mobile App', api: 'API / Library', cli: 'CLI Tool',
  design: 'Design / UI', docs: 'Documentation', other: 'Other',
};

export const TYPE_OPTIONS = [
  { value: 'web', label: 'Web App' },
  { value: 'mobile', label: 'Mobile App' },
  { value: 'api', label: 'API / Library' },
  { value: 'cli', label: 'CLI Tool' },
  { value: 'design', label: 'Design / UI' },
  { value: 'docs', label: 'Documentation' },
  { value: 'other', label: 'Other' },
];

export const ALL_TYPE_VALUES = TYPE_OPTIONS.map(o => o.value);
