import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
  uniqueIndex,
  unique,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ─── 1. Better Auth Core Tables ──────────────────────────────────────────────

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  role: text('role', { enum: ['member', 'admin'] }).notNull().default('member'),
  termsVersion: text('terms_version').default('2.0'),
  termsAcceptedAt: timestamp('terms_accepted_at', { withTimezone: true }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ─── 2. Whitelist: authorized_email ──────────────────────────────────────────

export const authorizedEmail = pgTable(
  'authorized_email',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull().unique(),
    notes: text('notes'),
    invitedBy: text('invited_by').references(() => user.id, { onDelete: 'set null' }),
    status: text('status', { enum: ['pending', 'active', 'revoked'] })
      .notNull()
      .default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    acceptedAt: timestamp('accepted_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('authorized_email_lower_idx').on(table.email),
    index('authorized_email_status_idx').on(table.status),
  ],
);

// ─── 3. Member Profile ───────────────────────────────────────────────────────

export const profile = pgTable(
  'profile',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull().unique(),
    displayName: text('display_name'),
    bio: text('bio'),
    roleTitle: text('role_title'),
    skills: text('skills').array().notNull().default([]),
    avatarUrl: text('avatar_url'),
    location: text('location'),
    locationPublic: boolean('location_public').notNull().default(true),

    // Social Links & Visibility Flags
    githubUrl: text('github_url'),
    githubPublic: boolean('github_public').notNull().default(true),
    portfolioUrl: text('portfolio_url'),
    portfolioPublic: boolean('portfolio_public').notNull().default(true),
    twitterUrl: text('twitter_url'),
    twitterPublic: boolean('twitter_public').notNull().default(true),
    linkedinUrl: text('linkedin_url'),
    linkedinPublic: boolean('linkedin_public').notNull().default(true),
    whatsappNumber: text('whatsapp_number'),
    whatsappPublic: boolean('whatsapp_public').notNull().default(false), // Private by default
    contactEmail: text('contact_email'),
    contactEmailPublic: boolean('contact_email_public').notNull().default(true),

    // System & Privacy Preferences
    isPublic: boolean('is_public').notNull().default(true),
    showProjects: boolean('show_projects').notNull().default(true),
    searchIndexable: boolean('search_indexable').notNull().default(false),
    theme: text('theme', { enum: ['light', 'dark', 'system'] })
      .notNull()
      .default('system'),

    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => [
    uniqueIndex('profile_slug_idx').on(table.slug),
    index('profile_user_id_idx').on(table.userId),
    index('profile_is_public_idx').on(table.isPublic),
    index('profile_search_indexable_idx').on(table.searchIndexable),
  ],
);

// ─── 4. Project Showcase ─────────────────────────────────────────────────────

export const project = pgTable(
  'project',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    source: text('source', { enum: ['github', 'figma', 'manual'] })
      .notNull()
      .default('manual'),
    projectType: text('project_type').notNull().default('other'),
    title: text('title').notNull(),
    description: text('description').default(''),
    repoName: text('repo_name'),
    repoUrl: text('repo_url'),
    repoId: integer('repo_id'),
    demoUrl: text('demo_url'),
    ogImageUrl: text('og_image_url'),
    technologies: text('technologies').array().notNull().default([]),
    isPublic: boolean('is_public').notNull().default(true),
    searchIndexable: boolean('search_indexable').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => [
    index('project_owner_id_idx').on(table.ownerId),
    index('project_is_public_idx').on(table.isPublic),
    index('project_search_indexable_idx').on(table.searchIndexable),
    index('project_created_at_idx').on(table.createdAt),
    index('project_type_idx').on(table.projectType),
  ],
);

// ─── 5. Figma Integration Connection ─────────────────────────────────────────

export const figmaConnection = pgTable(
  'figma_connection',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessTokenEnc: text('access_token_enc').notNull(),
    refreshTokenEnc: text('refresh_token_enc'),
    keyVersion: integer('key_version').notNull().default(1),
    tokenType: text('token_type').notNull().default('Bearer'),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    figmaUserId: text('figma_user_id'),
    figmaEmail: text('figma_email'),
    figmaHandle: text('figma_handle'),
    figmaAvatarUrl: text('figma_avatar_url'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [index('figma_connection_user_id_idx').on(table.userId)],
);

// ─── 6. Figma Files ──────────────────────────────────────────────────────────

export const figmaFile = pgTable(
  'figma_file',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    fileKey: text('file_key').notNull(),
    fileName: text('file_name').notNull(),
    thumbnailUrl: text('thumbnail_url'),
    figmaUrl: text('figma_url'),
    lastModified: timestamp('last_modified', { withTimezone: true }),
    pagesCount: integer('pages_count'),
    componentsCount: integer('components_count'),
    teamName: text('team_name'),
    projectName: text('project_name'),
    description: text('description'),
    isPublic: boolean('is_public').notNull().default(true),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    unique('figma_file_owner_file_key_unique').on(table.ownerId, table.fileKey),
    index('figma_file_owner_id_idx').on(table.ownerId),
  ],
);

// ─── 7. Audit Log ────────────────────────────────────────────────────────────

export const auditLog = pgTable(
  'audit_log',
  {
    id: text('id').primaryKey(),
    actorId: text('actor_id').references(() => user.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    targetType: text('target_type').notNull(),
    targetId: text('target_id'),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('audit_log_actor_id_idx').on(table.actorId),
    index('audit_log_created_at_idx').on(table.createdAt),
  ],
);

// ─── Relations ───────────────────────────────────────────────────────────────

export const userRelations = relations(user, ({ one, many }) => ({
  profile: one(profile, {
    fields: [user.id],
    references: [profile.userId],
  }),
  projects: many(project),
  sessions: many(session),
  accounts: many(account),
  figmaConnection: one(figmaConnection, {
    fields: [user.id],
    references: [figmaConnection.userId],
  }),
  figmaFiles: many(figmaFile),
}));

export const profileRelations = relations(profile, ({ one }) => ({
  user: one(user, {
    fields: [profile.userId],
    references: [user.id],
  }),
}));

export const projectRelations = relations(project, ({ one }) => ({
  owner: one(user, {
    fields: [project.ownerId],
    references: [user.id],
  }),
}));

export const figmaFileRelations = relations(figmaFile, ({ one }) => ({
  owner: one(user, {
    fields: [figmaFile.ownerId],
    references: [user.id],
  }),
}));

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  actor: one(user, {
    fields: [auditLog.actorId],
    references: [user.id],
  }),
}));
