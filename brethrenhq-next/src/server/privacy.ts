export interface Viewer {
  userId?: string | null;
  role?: string | null;
}

export interface RawProfile {
  id: string;
  userId: string;
  slug: string;
  displayName?: string | null;
  bio?: string | null;
  roleTitle?: string | null;
  skills: string[];
  avatarUrl?: string | null;
  location?: string | null;
  locationPublic: boolean;
  githubUrl?: string | null;
  githubPublic: boolean;
  portfolioUrl?: string | null;
  portfolioPublic: boolean;
  twitterUrl?: string | null;
  twitterPublic: boolean;
  linkedinUrl?: string | null;
  linkedinPublic: boolean;
  whatsappNumber?: string | null;
  whatsappPublic: boolean;
  contactEmail?: string | null;
  contactEmailPublic: boolean;
  isPublic: boolean;
  showProjects: boolean;
  searchIndexable?: boolean;
  theme?: string | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
  deletedAt?: Date | string | null;
}

export interface PublicProfile {
  id: string;
  userId: string;
  slug: string;
  displayName: string | null;
  bio: string | null;
  roleTitle: string | null;
  skills: string[];
  avatarUrl: string | null;
  location: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  twitterUrl: string | null;
  linkedinUrl: string | null;
  whatsappNumber: string | null;
  contactEmail: string | null;
  isPublic: boolean;
  showProjects: boolean;
  searchIndexable: boolean;
  createdAt?: Date | string | null;
  isOwner?: boolean;
}

export interface RawProject {
  id: string;
  ownerId: string;
  source: 'github' | 'figma' | 'manual';
  projectType: string;
  title: string;
  description?: string | null;
  repoName?: string | null;
  repoUrl?: string | null;
  repoId?: number | null;
  demoUrl?: string | null;
  ogImageUrl?: string | null;
  technologies: string[];
  isPublic: boolean;
  searchIndexable?: boolean;
  createdAt: Date | string;
  updatedAt?: Date | string | null;
  deletedAt?: Date | string | null;
}

export interface PublicProject {
  id: string;
  ownerId: string;
  source: 'github' | 'figma' | 'manual';
  projectType: string;
  title: string;
  description: string;
  repoName: string | null;
  repoUrl: string | null;
  repoId: number | null;
  demoUrl: string | null;
  ogImageUrl: string | null;
  technologies: string[];
  isPublic: boolean;
  searchIndexable: boolean;
  createdAt: Date | string;
  updatedAt?: Date | string | null;
}

/**
 * Sanitizes a profile record according to privacy flags and viewer identity.
 *
 * Rules:
 * - If profile.deletedAt is set: return null.
 * - If viewer is owner or admin: return all fields intact.
 * - If profile.isPublic === false: return null for non-owners/non-admins.
 * - For non-owners: strip fields where the respective *Public flag is false.
 */
export function toPublicProfile(
  rawProfile: RawProfile | null | undefined,
  viewer?: Viewer | null,
): PublicProfile | null {
  if (!rawProfile || rawProfile.deletedAt) {
    return null;
  }

  const isOwner = Boolean(viewer?.userId && viewer.userId === rawProfile.userId);
  const isAdmin = Boolean(viewer?.role === 'admin');

  if (isOwner || isAdmin) {
    return {
      id: rawProfile.id,
      userId: rawProfile.userId,
      slug: rawProfile.slug,
      displayName: rawProfile.displayName || null,
      bio: rawProfile.bio || null,
      roleTitle: rawProfile.roleTitle || null,
      skills: rawProfile.skills || [],
      avatarUrl: rawProfile.avatarUrl || null,
      location: rawProfile.location || null,
      githubUrl: rawProfile.githubUrl || null,
      portfolioUrl: rawProfile.portfolioUrl || null,
      twitterUrl: rawProfile.twitterUrl || null,
      linkedinUrl: rawProfile.linkedinUrl || null,
      whatsappNumber: rawProfile.whatsappNumber || null,
      contactEmail: rawProfile.contactEmail || null,
      isPublic: rawProfile.isPublic,
      showProjects: rawProfile.showProjects,
      searchIndexable: rawProfile.searchIndexable ?? false,
      createdAt: rawProfile.createdAt,
      isOwner: true,
    };
  }

  // Visitor or other member
  if (!rawProfile.isPublic) {
    return null;
  }

  return {
    id: rawProfile.id,
    userId: rawProfile.userId,
    slug: rawProfile.slug,
    displayName: rawProfile.displayName || null,
    bio: rawProfile.bio || null,
    roleTitle: rawProfile.roleTitle || null,
    skills: rawProfile.skills || [],
    avatarUrl: rawProfile.avatarUrl || null,
    location: rawProfile.locationPublic ? rawProfile.location || null : null,
    githubUrl: rawProfile.githubPublic ? rawProfile.githubUrl || null : null,
    portfolioUrl: rawProfile.portfolioPublic ? rawProfile.portfolioUrl || null : null,
    twitterUrl: rawProfile.twitterPublic ? rawProfile.twitterUrl || null : null,
    linkedinUrl: rawProfile.linkedinPublic ? rawProfile.linkedinUrl || null : null,
    whatsappNumber: rawProfile.whatsappPublic ? rawProfile.whatsappNumber || null : null,
    contactEmail: rawProfile.contactEmailPublic ? rawProfile.contactEmail || null : null,
    isPublic: true,
    showProjects: rawProfile.showProjects,
    searchIndexable: rawProfile.searchIndexable ?? false,
    createdAt: rawProfile.createdAt,
    isOwner: false,
  };
}

/**
 * Sanitizes a project record according to visibility and viewer identity.
 *
 * Rules:
 * - If project.deletedAt is set: return null.
 * - If viewer is owner or admin: return full project.
 * - If project.isPublic === false: return null for non-owners/non-admins.
 */
export function toPublicProject(
  rawProject: RawProject | null | undefined,
  viewer?: Viewer | null,
): PublicProject | null {
  if (!rawProject || rawProject.deletedAt) {
    return null;
  }

  const isOwner = Boolean(viewer?.userId && viewer.userId === rawProject.ownerId);
  const isAdmin = Boolean(viewer?.role === 'admin');

  if (isOwner || isAdmin) {
    return {
      id: rawProject.id,
      ownerId: rawProject.ownerId,
      source: rawProject.source,
      projectType: rawProject.projectType,
      title: rawProject.title,
      description: rawProject.description || '',
      repoName: rawProject.repoName || null,
      repoUrl: rawProject.repoUrl || null,
      repoId: rawProject.repoId || null,
      demoUrl: rawProject.demoUrl || null,
      ogImageUrl: rawProject.ogImageUrl || null,
      technologies: rawProject.technologies || [],
      isPublic: rawProject.isPublic,
      searchIndexable: rawProject.searchIndexable ?? false,
      createdAt: rawProject.createdAt,
      updatedAt: rawProject.updatedAt,
    };
  }

  if (!rawProject.isPublic) {
    return null;
  }

  return {
    id: rawProject.id,
    ownerId: rawProject.ownerId,
    source: rawProject.source,
    projectType: rawProject.projectType,
    title: rawProject.title,
    description: rawProject.description || '',
    repoName: rawProject.repoName || null,
    repoUrl: rawProject.repoUrl || null,
    repoId: rawProject.repoId || null,
    demoUrl: rawProject.demoUrl || null,
    ogImageUrl: rawProject.ogImageUrl || null,
    technologies: rawProject.technologies || [],
    isPublic: true,
    searchIndexable: rawProject.searchIndexable ?? false,
    createdAt: rawProject.createdAt,
    updatedAt: rawProject.updatedAt,
  };
}
