'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, Trash2, ExternalLink, Upload, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { createProjectAction, updateProjectAction, deleteProjectAction } from '@/server/actions/project';
import type { PublicProject } from '@/server/privacy';

interface ProjectsManagerProps {
  initialProjects: PublicProject[];
}

export function ProjectsManager({ initialProjects }: ProjectsManagerProps) {
  const router = useRouter();
  const [projects, setProjects] = React.useState<PublicProject[]>(initialProjects);

  // Modal State
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProject, setEditingProject] = React.useState<PublicProject | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>({});

  // Delete Confirmation State
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  // Form Fields
  const [title, setTitle] = React.useState('');
  const [projectType, setProjectType] = React.useState('web');
  const [source, setSource] = React.useState<'github' | 'figma' | 'manual'>('manual');
  const [description, setDescription] = React.useState('');
  const [demoUrl, setDemoUrl] = React.useState('');
  const [repoUrl, setRepoUrl] = React.useState('');
  const [technologiesText, setTechnologiesText] = React.useState('');
  const [ogImageUrl, setOgImageUrl] = React.useState('');
  const [isPublic, setIsPublic] = React.useState(true);
  const [searchIndexable, setSearchIndexable] = React.useState(false);

  // Thumbnail upload ref
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isUploadingThumb, setIsUploadingThumb] = React.useState(false);

  const openCreateModal = () => {
    setEditingProject(null);
    setTitle('');
    setProjectType('web');
    setSource('manual');
    setDescription('');
    setDemoUrl('');
    setRepoUrl('');
    setTechnologiesText('');
    setOgImageUrl('');
    setIsPublic(true);
    setSearchIndexable(false);
    setError(null);
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (p: PublicProject) => {
    setEditingProject(p);
    setTitle(p.title);
    setProjectType(p.projectType);
    setSource(p.source);
    setDescription(p.description || '');
    setDemoUrl(p.demoUrl || '');
    setRepoUrl(p.repoUrl || '');
    setTechnologiesText((p.technologies || []).join(', '));
    setOgImageUrl(p.ogImageUrl || '');
    setIsPublic(p.isPublic);
    setSearchIndexable(p.searchIndexable || false);
    setError(null);
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Thumbnail image must be under 5MB.');
      return;
    }

    setIsUploadingThumb(true);
    try {
      const signRes = await fetch('/api/upload/thumbnail-sign', { method: 'POST' });
      if (!signRes.ok) throw new Error('Failed to get thumbnail upload signature.');
      const signData = await signRes.json();

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signData.apiKey);
      formData.append('timestamp', signData.timestamp.toString());
      formData.append('signature', signData.signature);
      formData.append('folder', signData.folder);
      if (signData.publicId) {
        formData.append('public_id', signData.publicId);
      }

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
        { method: 'POST', body: formData },
      );

      if (!uploadRes.ok) throw new Error('Thumbnail upload to Cloudinary failed.');
      const uploadResult = await uploadRes.json();
      setOgImageUrl(uploadResult.secure_url || uploadResult.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsUploadingThumb(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setFieldErrors({});

    const techArray = technologiesText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      if (editingProject) {
        const res = await updateProjectAction(editingProject.id, {
          title,
          projectType,
          source,
          description,
          demoUrl: demoUrl || undefined,
          repoUrl: repoUrl || undefined,
          ogImageUrl: ogImageUrl || undefined,
          technologies: techArray,
          isPublic,
          searchIndexable,
        });

        if (!res.success) {
          setError(res.error || 'Failed to update project.');
          if (res.fieldErrors) setFieldErrors(res.fieldErrors);
          return;
        }

        setProjects((prev) =>
          prev.map((p) =>
            p.id === editingProject.id
              ? {
                  ...p,
                  title,
                  projectType,
                  source,
                  description,
                  demoUrl: demoUrl || null,
                  repoUrl: repoUrl || null,
                  ogImageUrl: ogImageUrl || null,
                  technologies: techArray,
                  isPublic,
                  searchIndexable,
                }
              : p,
          ),
        );
      } else {
        const res = await createProjectAction({
          title,
          projectType,
          source,
          description,
          demoUrl: demoUrl || undefined,
          repoUrl: repoUrl || undefined,
          ogImageUrl: ogImageUrl || undefined,
          technologies: techArray,
          isPublic,
          searchIndexable,
        });

        if (!res.success) {
          setError(res.error || 'Failed to create project.');
          if (res.fieldErrors) setFieldErrors(res.fieldErrors);
          return;
        }

        if (res.data?.id) {
          const newEntry: PublicProject = {
            id: res.data.id,
            ownerId: '',
            source,
            projectType,
            title,
            description,
            repoName: null,
            repoUrl: repoUrl || null,
            repoId: null,
            demoUrl: demoUrl || null,
            ogImageUrl: ogImageUrl || null,
            technologies: techArray,
            isPublic,
            searchIndexable,
            createdAt: new Date(),
          };
          setProjects((prev) => [newEntry, ...prev]);
        }
      }

      setIsModalOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setIsDeleting(true);
    try {
      const res = await deleteProjectAction(id);
      if (!res.success) {
        alert(res.error || 'Failed to delete project.');
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setDeletingId(null);
      router.refresh();
    } catch {
      alert('Failed to delete project.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
        <div>
          <h3 className="font-serif text-xl font-semibold text-[var(--ink)]">
            Catalogued Projects
          </h3>
          <p className="font-sans text-xs text-[var(--muted)]">
            Manage your public showcases and private drafts in the workshop archive.
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={openCreateModal} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" />
          <span>New project</span>
        </Button>
      </div>

      {projects.length > 0 ? (
        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-[6px] border border-[var(--line)] bg-[var(--surface)]"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-serif text-base font-medium text-[var(--ink)]">
                    {p.title}
                  </h4>
                  <Badge variant={p.isPublic ? 'moss' : 'muted'} className="text-[10px]">
                    {p.isPublic ? 'Public' : 'Private draft'}
                  </Badge>
                  <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
                    {p.projectType}
                  </span>
                </div>

                {p.description && (
                  <p className="font-sans text-xs text-[var(--muted)] line-clamp-1 max-w-lg">
                    {p.description}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-1 text-xs font-mono text-[var(--muted)]">
                  {p.demoUrl && (
                    <a
                      href={p.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[var(--ink)]"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Live link</span>
                    </a>
                  )}
                  {p.repoUrl && (
                    <a
                      href={p.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[var(--ink)]"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Repo</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEditModal(p)}
                  className="gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Button>

                {deletingId === p.id ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={isDeleting}
                      onClick={() => handleDeleteProject(p.id)}
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeletingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingId(p.id)}
                    className="text-[var(--muted)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[6px] border border-dashed border-[var(--line)] p-8 text-center bg-[var(--surface)]/40 space-y-3">
          <p className="font-serif text-base text-[var(--ink)]">No projects yet</p>
          <p className="font-sans text-xs text-[var(--muted)] max-w-sm mx-auto">
            Add a project to showcase software, tools, or Figma files to your fellow members.
          </p>
          <Button variant="secondary" size="sm" onClick={openCreateModal} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Add your first project</span>
          </Button>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? 'Edit project entry' : 'New project entry'}
        description="Provide accurate metadata. Private drafts remain hidden from visitors."
        className="max-w-xl"
      >
        <form onSubmit={handleSaveProject} className="space-y-4">
          <Input
            label="Project title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Distributed Consensus Engine"
            error={fieldErrors.title?.[0]}
            required
            maxLength={100}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Project Type
              </label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="w-full h-9 px-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--ember)]"
              >
                <option value="web">Web application</option>
                <option value="mobile">Mobile application</option>
                <option value="design">Design / Figma</option>
                <option value="api">API / Backend</option>
                <option value="cli">CLI / Developer tool</option>
                <option value="docs">Documentation / Spec</option>
                <option value="other">Other craft</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                Source Type
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as 'github' | 'figma' | 'manual')}
                className="w-full h-9 px-3 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--ember)]"
              >
                <option value="manual">Manual entry</option>
                <option value="github">GitHub linked</option>
                <option value="figma">Figma linked</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What does it do? What architectural problems does it address?"
              className="w-full px-3 py-2 text-xs sm:text-sm font-sans rounded-[4px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--ember)] resize-none"
              maxLength={2000}
            />
            {fieldErrors.description && (
              <p className="font-mono text-xs text-[var(--danger)]">
                {fieldErrors.description[0]}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Live demo URL (HTTPS)"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://example.com"
              error={fieldErrors.demoUrl?.[0]}
            />

            <Input
              label="Source repo URL (HTTPS)"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/org/repo"
              error={fieldErrors.repoUrl?.[0]}
            />
          </div>

          <Input
            label="Technologies (comma separated)"
            value={technologiesText}
            onChange={(e) => setTechnologiesText(e.target.value)}
            placeholder="TypeScript, Next.js, PostgreSQL, Tailwind"
            error={fieldErrors.technologies?.[0]}
          />

          {/* Thumbnail upload section */}
          <div className="space-y-2 rounded-[4px] border border-[var(--line)] p-3 bg-[var(--paper)]/50">
            <label className="block text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
              Visual Thumbnail (Optional)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleThumbnailUpload}
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isUploadingThumb}
                onClick={() => fileInputRef.current?.click()}
                className="gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingThumb ? 'Uploading...' : 'Upload screenshot'}</span>
              </Button>
              {ogImageUrl && (
                <span className="font-mono text-xs text-[var(--moss)] inline-flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span>Image attached</span>
                </span>
              )}
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--ink)] pt-1">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded border-[var(--line)] text-[var(--ember)] focus:ring-[var(--ember)]"
            />
            <span className="font-medium">Publish to public directory immediately</span>
          </label>

          <div className="space-y-1 pt-2 border-t border-[var(--line)]/50">
            <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-[var(--ink)]">
              <input
                type="checkbox"
                checked={searchIndexable}
                onChange={(e) => setSearchIndexable(e.target.checked)}
                className="rounded border-[var(--line)] text-[var(--ember)] focus:ring-[var(--ember)]"
              />
              <span className="font-medium">Allow search engines to index this project</span>
            </label>
            <p className="font-sans text-[11px] text-[var(--muted)] pl-5">
              Default is off. Non-indexed projects are marked with &quot;noindex&quot; and excluded from sitemap.xml. Requires project to be public.
            </p>
          </div>

          {error && <p className="font-mono text-xs text-[var(--danger)]">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[var(--line)]">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingProject ? 'Save changes' : 'Create project'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
