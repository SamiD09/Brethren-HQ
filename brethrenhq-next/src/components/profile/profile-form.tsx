'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Check, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updateProfileAction } from '@/server/actions/profile';
import type { RawProfile } from '@/server/privacy';

interface ProfileFormProps {
  initialProfile: RawProfile;
}

export function ProfileForm({ initialProfile }: ProfileFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});

  // Form states
  const [displayName, setDisplayName] = React.useState(initialProfile.displayName || '');
  const [roleTitle, setRoleTitle] = React.useState(initialProfile.roleTitle || '');
  const [bio, setBio] = React.useState(initialProfile.bio || '');
  const [location, setLocation] = React.useState(initialProfile.location || '');
  const [locationPublic, setLocationPublic] = React.useState(initialProfile.locationPublic);

  const [skills, setSkills] = React.useState<string[]>(initialProfile.skills || []);
  const [newSkillInput, setNewSkillInput] = React.useState('');

  const [portfolioUrl, setPortfolioUrl] = React.useState(initialProfile.portfolioUrl || '');
  const [portfolioPublic, setPortfolioPublic] = React.useState(initialProfile.portfolioPublic);

  const [githubUrl, setGithubUrl] = React.useState(initialProfile.githubUrl || '');
  const [githubPublic, setGithubPublic] = React.useState(initialProfile.githubPublic);

  const [twitterUrl, setTwitterUrl] = React.useState(initialProfile.twitterUrl || '');
  const [twitterPublic, setTwitterPublic] = React.useState(initialProfile.twitterPublic);

  const [linkedinUrl, setLinkedinUrl] = React.useState(initialProfile.linkedinUrl || '');
  const [linkedinPublic, setLinkedinPublic] = React.useState(initialProfile.linkedinPublic);

  const [whatsappNumber, setWhatsappNumber] = React.useState(initialProfile.whatsappNumber || '');
  const [whatsappPublic, setWhatsappPublic] = React.useState(initialProfile.whatsappPublic);

  const [contactEmail, setContactEmail] = React.useState(initialProfile.contactEmail || '');
  const [contactEmailPublic, setContactEmailPublic] = React.useState(initialProfile.contactEmailPublic);

  const [isPublic, setIsPublic] = React.useState(initialProfile.isPublic);
  const [showProjects, setShowProjects] = React.useState(initialProfile.showProjects);
  const [searchIndexable, setSearchIndexable] = React.useState(initialProfile.searchIndexable || false);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillInput.trim();
    if (trimmed && !skills.includes(trimmed) && skills.length < 20) {
      setSkills([...skills, trimmed]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setFieldErrors({});
    setSuccess(false);

    try {
      const res = await updateProfileAction({
        displayName,
        roleTitle,
        bio,
        location,
        locationPublic,
        skills,
        portfolioUrl: portfolioUrl || undefined,
        portfolioPublic,
        githubUrl: githubUrl || undefined,
        githubPublic,
        twitterUrl: twitterUrl || undefined,
        twitterPublic,
        linkedinUrl: linkedinUrl || undefined,
        linkedinPublic,
        whatsappNumber: whatsappNumber || undefined,
        whatsappPublic,
        contactEmail: contactEmail || undefined,
        contactEmailPublic,
        isPublic,
        showProjects,
        searchIndexable,
        theme: (initialProfile.theme as 'light' | 'dark' | 'system') || 'system',
      });

      if (!res.success) {
        setError(res.error || 'Failed to update profile.');
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
        }
        return;
      }

      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {/* Basic Profile Details */}
      <section className="space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[var(--ink)] border-b border-[var(--line)] pb-2">
          Basic Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Samuel Adekunle"
            error={fieldErrors.displayName?.[0]}
            maxLength={100}
            required
          />

          <Input
            label="Role or focus"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="e.g. Systems Engineer & Type Designer"
            error={fieldErrors.roleTitle?.[0]}
            maxLength={100}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
            Biography
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="A short note about what you craft, research, or care about."
            className="w-full px-3 py-2 text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ember)] transition-colors resize-none"
            maxLength={500}
          />
          <div className="flex justify-between text-[11px] font-mono text-[var(--muted)]">
            <span>Keep it specific and plain-spoken.</span>
            <span>{bio.length} / 500</span>
          </div>
          {fieldErrors.bio && (
            <p className="font-mono text-xs text-[var(--danger)]">{fieldErrors.bio[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Input
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Lagos, Nigeria or Remote"
            error={fieldErrors.location?.[0]}
          />
          <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--muted)]">
            <input
              type="checkbox"
              checked={locationPublic}
              onChange={(e) => setLocationPublic(e.target.checked)}
              className="rounded border-[var(--line)] text-[var(--ember)] focus:ring-[var(--ember)]"
            />
            <span>Make location visible to public visitors</span>
          </label>
        </div>
      </section>

      {/* Skills & Technologies */}
      <section className="space-y-3">
        <h3 className="font-serif text-lg font-semibold text-[var(--ink)] border-b border-[var(--line)] pb-2">
          Skills & Focus Areas
        </h3>

        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 font-mono text-xs px-2 py-1 rounded-[3px] bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-[var(--muted)] hover:text-[var(--danger)]"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {skills.length === 0 && (
            <span className="font-mono text-xs text-[var(--muted)]">
              No skills added yet. Add tools, languages, or craft disciplines below.
            </span>
          )}
        </div>

        {skills.length < 20 && (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill(e);
                }
              }}
              placeholder="e.g. Rust, Figma, PostgreSQL"
              className="h-8 px-3 text-xs font-mono rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ember)] w-56"
            />
            <Button type="button" variant="secondary" size="sm" onClick={handleAddSkill} className="h-8 gap-1">
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </Button>
          </div>
        )}
      </section>

      {/* Social & Contact Links */}
      <section className="space-y-4">
        <h3 className="font-serif text-lg font-semibold text-[var(--ink)] border-b border-[var(--line)] pb-2">
          External Links & Contacts
        </h3>
        <p className="font-sans text-xs text-[var(--muted)]">
          Control which links are public. Unchecked items remain strictly visible only to you and admins.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Input
              label="Website or Portfolio (HTTPS)"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://yoursite.com"
              error={fieldErrors.portfolioUrl?.[0]}
            />
            <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={portfolioPublic}
                onChange={(e) => setPortfolioPublic(e.target.checked)}
              />
              <span>Publicly visible</span>
            </label>
          </div>

          <div className="space-y-1">
            <Input
              label="GitHub URL (HTTPS)"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              error={fieldErrors.githubUrl?.[0]}
            />
            <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={githubPublic}
                onChange={(e) => setGithubPublic(e.target.checked)}
              />
              <span>Publicly visible</span>
            </label>
          </div>

          <div className="space-y-1">
            <Input
              label="Twitter / X URL (HTTPS)"
              value={twitterUrl}
              onChange={(e) => setTwitterUrl(e.target.value)}
              placeholder="https://x.com/handle"
              error={fieldErrors.twitterUrl?.[0]}
            />
            <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={twitterPublic}
                onChange={(e) => setTwitterPublic(e.target.checked)}
              />
              <span>Publicly visible</span>
            </label>
          </div>

          <div className="space-y-1">
            <Input
              label="LinkedIn URL (HTTPS)"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              error={fieldErrors.linkedinUrl?.[0]}
            />
            <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={linkedinPublic}
                onChange={(e) => setLinkedinPublic(e.target.checked)}
              />
              <span>Publicly visible</span>
            </label>
          </div>

          <div className="space-y-1">
            <Input
              label="Contact Email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="you@domain.com"
              error={fieldErrors.contactEmail?.[0]}
            />
            <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={contactEmailPublic}
                onChange={(e) => setContactEmailPublic(e.target.checked)}
              />
              <span>Publicly visible</span>
            </label>
          </div>

          <div className="space-y-1">
            <Input
              label="WhatsApp Number"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+234 801 234 5678"
              error={fieldErrors.whatsappNumber?.[0]}
            />
            <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--muted)]">
              <input
                type="checkbox"
                checked={whatsappPublic}
                onChange={(e) => setWhatsappPublic(e.target.checked)}
              />
              <span>Publicly visible (Private by default)</span>
            </label>
          </div>
        </div>
      </section>

      {/* Visibility & Directory Preferences */}
      <section className="space-y-3 border-t border-[var(--line)] pt-6">
        <h3 className="font-serif text-lg font-semibold text-[var(--ink)]">
          Visibility & Collective Directory
        </h3>

        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer font-sans text-sm text-[var(--ink)]">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded border-[var(--line)] text-[var(--ember)] focus:ring-[var(--ember)]"
            />
            <span className="font-medium">Show profile in public collective index (/brothers)</span>
          </label>
          <p className="font-sans text-xs text-[var(--muted)] pl-5">
            If turned off, only you and administrators can view your profile page.
          </p>

          <label className="flex items-center gap-2 cursor-pointer font-sans text-sm text-[var(--ink)] pt-2">
            <input
              type="checkbox"
              checked={showProjects}
              onChange={(e) => setShowProjects(e.target.checked)}
              className="rounded border-[var(--line)] text-[var(--ember)] focus:ring-[var(--ember)]"
            />
            <span className="font-medium">Show projects section on your profile</span>
          </label>

          <div className="pt-2 border-t border-[var(--line)]/50">
            <label className="flex items-center gap-2 cursor-pointer font-sans text-sm text-[var(--ink)]">
              <input
                type="checkbox"
                checked={searchIndexable}
                onChange={(e) => setSearchIndexable(e.target.checked)}
                className="rounded border-[var(--line)] text-[var(--ember)] focus:ring-[var(--ember)]"
              />
              <span className="font-medium">Allow search engines to index your profile</span>
            </label>
            <p className="font-sans text-xs text-[var(--muted)] pl-5 mt-1">
              Default is off (privacy first). When disabled, search crawlers are instructed with &quot;noindex&quot; and your profile is excluded from sitemap.xml. Requires profile to be public.
            </p>
          </div>
        </div>
      </section>

      {/* Feedback Messages */}
      {error && <p className="font-mono text-xs text-[var(--danger)]">{error}</p>}
      {success && (
        <p className="font-mono text-xs text-[var(--moss)] inline-flex items-center gap-1">
          <Check className="w-3.5 h-3.5" />
          <span>Profile changes saved successfully.</span>
        </p>
      )}

      {/* Submit Button */}
      <div className="flex items-center gap-3 pt-4 border-t border-[var(--line)]">
        <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
          {isSubmitting ? 'Saving changes...' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}
