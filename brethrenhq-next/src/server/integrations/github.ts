import { db } from '@/server/db';
import { account } from '@/server/db/schema';
import { eq, and } from 'drizzle-orm';

export interface GitHubRepository {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  isPrivate: boolean;
  language: string | null;
  topics: string[];
  updatedAt: string;
}

/**
 * Retrieves the stored GitHub OAuth access token for a member.
 */
export async function getGitHubAccessToken(userId: string): Promise<string | null> {
  const ghAccount = await db.query.account.findFirst({
    where: and(eq(account.userId, userId), eq(account.providerId, 'github')),
  });

  return ghAccount?.accessToken || null;
}

/**
 * Fetches user repositories from GitHub API using the member's access token.
 */
export async function fetchUserGitHubRepos(accessToken: string): Promise<GitHubRepository[]> {
  const res = await fetch('https://api.github.com/user/repos?sort=updated&per_page=30&type=all', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'BrethrenHQ/1.0',
    },
  });

  if (res.status === 401 || res.status === 403) {
    throw new Error('GITHUB_TOKEN_EXPIRED: GitHub authorization has expired or was revoked.');
  }

  if (!res.ok) {
    throw new Error(`GITHUB_API_ERROR: GitHub API returned status ${res.status}`);
  }

  const rawRepos = (await res.json()) as Array<{
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    homepage: string | null;
    private: boolean;
    language: string | null;
    topics?: string[];
    updated_at: string;
  }>;

  return rawRepos.map((r) => ({
    id: r.id,
    name: r.name,
    fullName: r.full_name,
    description: r.description,
    htmlUrl: r.html_url,
    homepage: r.homepage,
    isPrivate: r.private,
    language: r.language,
    topics: r.topics || [],
    updatedAt: r.updated_at,
  }));
}
