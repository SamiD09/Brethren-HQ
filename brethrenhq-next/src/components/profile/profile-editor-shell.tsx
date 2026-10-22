'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Tabs } from '@/components/ui/tabs';
import { AvatarUploader } from './avatar-uploader';
import { ProfileForm } from './profile-form';
import { ProjectsManager } from './projects-manager';
import { GitHubManager } from './github-manager';
import { FigmaManager } from './figma-manager';
import { SettingsManager } from './settings-manager';
import type { RawProfile, PublicProject } from '@/server/privacy';

interface ProfileEditorShellProps {
  profile: RawProfile;
  projects: PublicProject[];
}

export function ProfileEditorShell({ profile, projects }: ProfileEditorShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'profile';

  const [activeTab, setActiveTab] = React.useState(initialTab);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    router.replace(`/profile/edit?tab=${tabId}`, { scroll: false });
  };

  const tabs = [
    { id: 'profile', label: 'Profile & Identity' },
    { id: 'projects', label: 'Projects', badge: projects.length },
    { id: 'github', label: 'GitHub' },
    { id: 'figma', label: 'Figma' },
    { id: 'settings', label: 'Account & Security' },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="space-y-3">
        <Link
          href={`/profile/${profile.slug}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>View your public profile</span>
        </Link>

        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
            Member Workspace
          </span>
          <h1 className="font-serif text-3xl font-semibold text-[var(--ink)]">
            Edit Profile & Showcase
          </h1>
        </div>
      </div>

      {/* Tabs navigation */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={handleTabChange} />

      {/* Tab Panels */}
      <div className="pt-2">
        {activeTab === 'profile' && (
          <div className="space-y-8 max-w-2xl">
            <AvatarUploader
              currentAvatarUrl={profile.avatarUrl}
              name={profile.displayName || 'Member'}
            />
            <ProfileForm initialProfile={profile} />
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="max-w-3xl">
            <ProjectsManager initialProjects={projects} />
          </div>
        )}

        {activeTab === 'github' && (
          <div className="max-w-3xl">
            <GitHubManager />
          </div>
        )}

        {activeTab === 'figma' && (
          <div className="max-w-3xl">
            <FigmaManager />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl">
            <SettingsManager />
          </div>
        )}
      </div>
    </div>
  );
}
