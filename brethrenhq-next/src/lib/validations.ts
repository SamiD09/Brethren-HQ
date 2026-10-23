import { z } from 'zod';
import {
  MAX_BIO_LENGTH,
  MAX_ROLE_LENGTH,
  MAX_SKILLS,
  MAX_PROJECT_TITLE_LENGTH,
  MAX_PROJECT_DESCRIPTION_LENGTH,
  MAX_PROJECT_TECHNOLOGIES,
} from './constants';

const httpsUrl = z
  .string()
  .trim()
  .refine(
    (val) => !val || (val.startsWith('https://') && z.string().url().safeParse(val).success),
    {
      message: 'Must be a valid HTTPS URL (e.g. https://example.com)',
    },
  );

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().max(100, 'Display name cannot exceed 100 characters').optional(),
  bio: z.string().trim().max(MAX_BIO_LENGTH, `Bio cannot exceed ${MAX_BIO_LENGTH} characters`).optional(),
  roleTitle: z.string().trim().max(MAX_ROLE_LENGTH, `Role title cannot exceed ${MAX_ROLE_LENGTH} characters`).optional(),
  skills: z
    .array(z.string().trim().min(1))
    .max(MAX_SKILLS, `Cannot have more than ${MAX_SKILLS} skills`)
    .default([]),
  location: z.string().trim().max(100).optional(),
  locationPublic: z.boolean().default(true),
  githubUrl: httpsUrl.optional(),
  githubPublic: z.boolean().default(true),
  portfolioUrl: httpsUrl.optional(),
  portfolioPublic: z.boolean().default(true),
  twitterUrl: httpsUrl.optional(),
  twitterPublic: z.boolean().default(true),
  linkedinUrl: httpsUrl.optional(),
  linkedinPublic: z.boolean().default(true),
  whatsappNumber: z.string().trim().max(25).optional(),
  whatsappPublic: z.boolean().default(false),
  contactEmail: z.string().trim().email('Invalid email address').or(z.literal('')).optional(),
  contactEmailPublic: z.boolean().default(true),
  isPublic: z.boolean().default(true),
  showProjects: z.boolean().default(true),
  searchIndexable: z.boolean().default(false),
  theme: z.enum(['light', 'dark', 'system']).default('system'),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(MAX_PROJECT_TITLE_LENGTH, `Title cannot exceed ${MAX_PROJECT_TITLE_LENGTH} characters`),
  projectType: z.string().trim().min(1, 'Project type is required').max(30),
  source: z.enum(['github', 'figma', 'manual']).default('manual'),
  description: z
    .string()
    .trim()
    .max(
      MAX_PROJECT_DESCRIPTION_LENGTH,
      `Description cannot exceed ${MAX_PROJECT_DESCRIPTION_LENGTH} characters`,
    )
    .default(''),
  repoName: z.string().trim().max(200).optional(),
  repoUrl: httpsUrl.optional(),
  repoId: z.number().int().optional(),
  demoUrl: httpsUrl.optional(),
  ogImageUrl: z.string().trim().optional(),
  technologies: z
    .array(z.string().trim().min(1))
    .max(MAX_PROJECT_TECHNOLOGIES, `Cannot exceed ${MAX_PROJECT_TECHNOLOGIES} technologies`)
    .default([]),
  isPublic: z.boolean().default(true),
  searchIndexable: z.boolean().default(false),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const inviteCreateSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  notes: z.string().trim().max(500).optional(),
});

export const bulkInviteSchema = z.object({
  emailsText: z.string().trim().min(1, 'Please provide at least one email'),
  defaultNotes: z.string().trim().max(200).optional(),
});
