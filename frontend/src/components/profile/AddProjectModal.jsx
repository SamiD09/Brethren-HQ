import { useState, useEffect } from 'react';
import { GitBranch, PenTool, FileText, ExternalLink, Loader2, AlertCircle, Link, Check, X, ChevronRight, Plus } from 'lucide-react';
import api from '../../services/api';
import { TYPE_OPTIONS } from '../../utils/badges';
import { useFormState } from '../../hooks/useFormState';
import { required, isValidUrl } from '../../utils/validators';
import Modal from '../shared/Modal';

const sources = [
  { id: 'github', label: 'GitHub repository', icon: GitBranch, desc: 'Import a repo from GitHub' },
  { id: 'figma', label: 'Figma design', icon: PenTool, desc: 'Import a design file from Figma' },
  { id: 'manual', label: 'Manual entry', icon: FileText, desc: 'Enter project details by hand' },
];

export default function AddProjectModal({ onClose, onCreated }) {
  const [sourceType, setSourceType] = useState(null);
  const [githubConnected, setGithubConnected] = useState(false);
  const [figmaConnected, setFigmaConnected] = useState(false);
  const [figmaFiles, setFigmaFiles] = useState([]);
  const [repos, setRepos] = useState([]);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);
  const [customType, setCustomType] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [thumbnailUploading, setThumbnailUploading] = useState(false);

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setThumbnailFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setThumbnailPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const { form, setForm, handleChange, errors, validate } = useFormState({
    source: 'manual',
    project_type: 'other',
    title: '',
    repo_name: '',
    repo_url: '',
    repo_id: null,
    demo_url: '',
    description: '',
    technologies: '',
  });

  const resetForm = (source) => {
    setCustomType('');
    setThumbnailFile(null);
    setThumbnailPreview('');
    setForm({
      source,
      project_type: source === 'github' ? 'github' : source === 'figma' ? 'figma' : 'other',
      title: '',
      repo_name: '',
      repo_url: '',
      repo_id: null,
      demo_url: '',
      description: '',
      technologies: '',
    });
  };

  const selectSource = (id) => {
    setError('');
    setShowManualForm(false);
    setSourceType(id);
    resetForm(id);

    if (id === 'github') {
      setChecking(true);
      api.get('/github/status/')
        .then((res) => {
          if (!res.data.connected) {
            setGithubConnected(false);
            return;
          }
          setGithubConnected(true);
          return api.get('/github/repos/').then((r) => setRepos(r.data)).catch((err) => {
            const msg = err.response?.data?.detail || 'Failed to load repositories';
            setError(msg);
          });
        })
        .catch(() => setGithubConnected(false))
        .finally(() => setChecking(false));
    }

    if (id === 'figma') {
      setChecking(true);
      api.get('/figma/status/')
        .then((res) => {
          if (!res.data.connected) {
            setFigmaConnected(false);
            return;
          }
          setFigmaConnected(true);
          return api.get('/figma/imported/').then((r) => setFigmaFiles(r.data)).catch(() => setFigmaFiles([]));
        })
        .catch(() => setFigmaConnected(false))
        .finally(() => setChecking(false));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate({
      title: required('Title is required'),
      demo_url: isValidUrl('Invalid demo URL'),
      repo_url: isValidUrl('Invalid repo URL'),
    })) return;
    setSubmitting(true);
    setError('');

    try {
      let ogImageUrl = '';
      if (thumbnailFile) {
        setThumbnailUploading(true);
        const fd = new FormData();
        fd.append('file', thumbnailFile);
        const uploadRes = await api.post('/upload/thumbnail/', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        ogImageUrl = uploadRes.data.url;
        setThumbnailUploading(false);
      }
      if (!ogImageUrl && form.demo_url) {
        try {
          const ogRes = await api.post('/preview/og-image/', { url: form.demo_url });
          ogImageUrl = ogRes.data.og_image || '';
        } catch {}
      }

      const projectType = form.project_type === 'other' && customType ? customType : form.project_type;

      await api.post('/projects/', {
        ...form,
        project_type: projectType,
        og_image_url: ogImageUrl,
        title: form.title || 'Untitled Project',
      });

      onCreated();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  const connectGitHub = async () => {
    try {
      const res = await api.post('/github/connect/', { next: `${window.location.origin}/brothers` });
      window.location.href = res.data.url;
    } catch {
      setError('Failed to initiate GitHub connection');
    }
  };

  const connectFigma = async () => {
    try {
      const res = await api.post('/figma/connect/');
      window.location.href = res.data.url;
    } catch {
      setError('Failed to initiate Figma connection');
    }
  };

  const backToSources = () => {
    setSourceType(null);
    setShowManualForm(false);
    setError('');
  };

  return (
    <Modal isOpen onClose={onClose} title="Add New Project">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-5">{error}</div>
      )}

      {/* Step 1: Source Selection */}
          {!sourceType && (
            <div>
              <p className="text-sm text-slate-400 mb-5">Choose where this project lives:</p>
              <div className="space-y-2.5">
                {sources.map((s) => {
                  const Icon = s.icon;
                  const styles = {
                    github: {
                      hover: 'hover:border-slate-500/50 hover:bg-slate-800/40',
                      icon: 'text-slate-300 bg-slate-800 group-hover:bg-slate-700 group-hover:text-white',
                    },
                    figma: {
                      hover: 'hover:border-purple-500/30 hover:bg-purple-500/5',
                      icon: 'text-purple-400 bg-purple-500/10 group-hover:bg-purple-500/20',
                    },
                    manual: {
                      hover: 'hover:border-brand-500/30 hover:bg-brand-500/5',
                      icon: 'text-brand-400 bg-brand-500/10 group-hover:bg-brand-500/20',
                    },
                  }[s.id];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectSource(s.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl bg-surface-900/50 border border-white/5 ${styles.hover} transition-all text-left group`}
                    >
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0 ${styles.icon}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{s.label}</p>
                        <p className="text-xs text-slate-500">{s.desc}</p>
                      </div>
                      <span className="text-slate-600 group-hover:text-slate-300 transition-colors">&rsaquo;</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* GitHub flow */}
          {sourceType === 'github' && !showManualForm && (
            <div>
              {checking ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-sm text-slate-400">Checking GitHub connection...</p>
                </div>
              ) : !githubConnected ? (
                <div className="text-center py-4">
                  <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-surface-700 flex items-center justify-center">
                    <GitBranch className="w-6 h-6 text-slate-400" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">Connect GitHub?</h3>
                  <p className="text-sm text-slate-400 mb-6">Import repositories to create projects faster.</p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button onClick={connectGitHub}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all text-sm">
                      <GitBranch className="w-4 h-4" />
                      Connect GitHub
                    </button>
                    <button onClick={() => setShowManualForm(true)}
                      className="px-5 py-2.5 bg-surface-700 text-slate-300 font-medium rounded-xl hover:bg-surface-600 transition-all text-sm">
                      Continue manually
                    </button>
                  </div>
                  <button onClick={backToSources} className="mt-5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                    Choose a different source
                  </button>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Select a repository</label>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {repos.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-4">No repositories found.</p>
                    ) : (
                      repos.map((repo) => (
                        <button
                          key={repo.id}
                          type="button"
                          onClick={() => {
                            setForm({
                              source: 'github',
                              project_type: 'github',
                              title: repo.name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
                              repo_name: repo.full_name,
                              repo_url: repo.html_url,
                              repo_id: repo.id,
                              demo_url: '',
                              description: repo.description || '',
                              technologies: repo.language ? repo.language : '',
                            });
                            setShowManualForm(true);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-all group ${
                            form.repo_id === repo.id
                              ? 'border-brand-500/50 bg-brand-500/10'
                              : 'border-white/5 bg-surface-900 hover:border-brand-500/30 hover:bg-surface-900/80'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <GitBranch className="w-3.5 h-3.5 text-slate-500 group-hover:text-brand-400 transition-colors shrink-0" />
                            <span className="text-sm font-medium text-white truncate flex-1">{repo.full_name}</span>
                            {repo.language && (
                              <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-700 text-slate-400">
                                {repo.language}
                              </span>
                            )}
                            <span className="text-slate-600 group-hover:text-brand-400 transition-colors text-xs shrink-0">&rarr;</span>
                          </div>
                          {repo.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1 pl-5">{repo.description}</p>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                  <div className="mt-4 flex flex-col items-center gap-2">
                    <button onClick={() => { resetForm('github'); setShowManualForm(true); }}
                      className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                      Or enter details manually
                    </button>
                    <button onClick={backToSources} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                      Choose a different source
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* GitHub manual form */}
          {sourceType === 'github' && showManualForm && (
            <GitHubForm
              form={form}
              onChange={handleChange}
              onSubmit={handleSubmit}
              submitting={submitting}
              onBack={backToSources}
              onCancel={onClose}
              customType={customType}
              onCustomTypeChange={setCustomType}
              thumbnailPreview={thumbnailPreview}
              onThumbnailChange={handleThumbnailChange}
              thumbnailUploading={thumbnailUploading}
            />
          )}

          {/* Figma flow */}
          {sourceType === 'figma' && !showManualForm && (
            <div>
              {checking ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-sm text-slate-400">Checking Figma connection...</p>
                </div>
              ) : !figmaConnected ? (
                <div className="text-center py-4">
                  <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-surface-700 flex items-center justify-center">
                    <PenTool className="w-6 h-6 text-slate-400" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">Connect Figma?</h3>
                  <p className="text-sm text-slate-400 mb-6">Link your Figma account to import design files.</p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button onClick={connectFigma}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all text-sm">
                      <PenTool className="w-4 h-4" />
                      Connect Figma
                    </button>
                    <button onClick={() => setShowManualForm(true)}
                      className="px-5 py-2.5 bg-surface-700 text-slate-300 font-medium rounded-xl hover:bg-surface-600 transition-all text-sm">
                      Continue manually
                    </button>
                  </div>
                  <button onClick={backToSources} className="mt-5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
                    Choose a different source
                  </button>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Select a design file</label>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {figmaFiles.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-4">No imported files found.</p>
                    ) : (
                      figmaFiles.map((file) => (
                        <button
                          key={file.id}
                          type="button"
                          onClick={() => {
                            setForm({
                              source: 'figma',
                              project_type: 'figma',
                              title: file.file_name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
                              repo_name: '',
                              repo_url: file.figma_url,
                              repo_id: null,
                              demo_url: '',
                              description: file.description || '',
                              technologies: '',
                            });
                            setShowManualForm(true);
                          }}
                          className="w-full text-left p-3 rounded-xl border transition-all group border-white/5 bg-surface-900 hover:border-purple-500/30 hover:bg-surface-900/80"
                        >
                          <div className="flex items-center gap-2">
                            <PenTool className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                            <span className="text-sm font-medium text-white truncate flex-1">{file.file_name}</span>
                            {file.team_name && (
                              <span className="shrink-0 text-[10px] text-slate-500">{file.team_name}</span>
                            )}
                            <span className="text-slate-600 group-hover:text-purple-400 transition-colors text-xs shrink-0">&rarr;</span>
                          </div>
                          {(file.pages_count != null || file.components_count != null) && (
                            <p className="text-xs text-slate-500 mt-1 pl-5">
                              {file.pages_count != null && `${file.pages_count} pages`}
                              {file.pages_count != null && file.components_count != null && ' · '}
                              {file.components_count != null && `${file.components_count} components`}
                            </p>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                  <div className="mt-4 flex flex-col items-center gap-2">
                    <button onClick={() => { resetForm('figma'); setShowManualForm(true); }}
                      className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                      Or enter details manually
                    </button>
                    <button onClick={backToSources} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                      Choose a different source
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Figma manual form */}
          {sourceType === 'figma' && showManualForm && (
            <FigmaForm
              form={form}
              setForm={setForm}
              onChange={handleChange}
              onSubmit={handleSubmit}
              submitting={submitting}
              onBack={backToSources}
              onCancel={onClose}
              customType={customType}
              onCustomTypeChange={setCustomType}
              thumbnailPreview={thumbnailPreview}
              onThumbnailChange={handleThumbnailChange}
              thumbnailUploading={thumbnailUploading}
            />
          )}

          {/* Manual form */}
          {sourceType === 'manual' && (
            <ManualForm
              form={form}
              onChange={handleChange}
              onSubmit={handleSubmit}
              submitting={submitting}
              onBack={backToSources}
              onCancel={onClose}
              customType={customType}
              onCustomTypeChange={setCustomType}
              thumbnailPreview={thumbnailPreview}
              onThumbnailChange={handleThumbnailChange}
              thumbnailUploading={thumbnailUploading}
            />
          )}
    </Modal>
  );
}

function ProjectTypeSelect({ value, onChange, options, label, customType, onCustomTypeChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">{label || 'Project Type'}</label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-all ${
              value === opt.value
                ? 'border-brand-500/40 bg-brand-500/10 text-brand-400'
                : 'border-white/5 bg-surface-900 text-slate-400 hover:border-white/10'
            }`}
          >
            <input
              type="radio"
              name="project_type"
              value={opt.value}
              checked={value === opt.value}
              onChange={onChange}
              className="sr-only"
            />
            {opt.label}
          </label>
        ))}
      </div>
      {value === 'other' && (
        <input
          type="text"
          value={customType}
          onChange={(e) => onCustomTypeChange(e.target.value)}
          placeholder="e.g. Chrome Extension, Game, Plugin"
          maxLength={20}
          className="mt-2 w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm"
        />
      )}
    </div>
  );
}

function BaseForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, children, thumbnailPreview, onThumbnailChange, thumbnailUploading }) {
  const isGitHubFig = form.source === 'github' || form.source === 'figma';

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {children}

      {!isGitHubFig && (
        <ProjectTypeSelect value={form.project_type} onChange={onChange} options={TYPE_OPTIONS} customType={customType} onCustomTypeChange={onCustomTypeChange} />
      )}

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Project Title</label>
        <input type="text" name="title" value={form.title} onChange={onChange} required
          className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm"
          placeholder={form.source === 'figma' ? 'My Figma Design' : 'My Awesome Project'} />
      </div>

      {form.source !== 'github' && (
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            {form.source === 'figma' ? 'Figma URL' : 'Repo URL'} <span className="text-slate-500 font-normal">(optional)</span>
          </label>
          <input type="url" name="repo_url" value={form.repo_url} onChange={onChange}
            className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm"
            placeholder={form.source === 'figma' ? 'https://figma.com/file/...' : 'https://github.com/username/repo'} />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Demo URL <span className="text-slate-500 font-normal">(optional)</span></label>
        <input type="url" name="demo_url" value={form.demo_url} onChange={onChange}
          className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm"
          placeholder="https://my-project.vercel.app" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Technologies <span className="text-slate-500 font-normal">(comma separated)</span></label>
        <input type="text" name="technologies" value={form.technologies} onChange={onChange}
          className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm"
          placeholder="e.g. React, Django, PostgreSQL, TailwindCSS" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Description <span className="text-slate-500 font-normal">(optional)</span></label>
        <textarea name="description" value={form.description} onChange={onChange} rows={3}
          className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm resize-none"
          placeholder="What does this project do?" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Thumbnail Image <span className="text-slate-500 font-normal">(optional)</span></label>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-900 border border-white/5 hover:border-brand-500/30 cursor-pointer transition-all text-sm text-slate-400 hover:text-white">
            <span>{thumbnailPreview ? 'Change' : 'Upload'}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onThumbnailChange} className="sr-only" />
          </label>
          {thumbnailPreview && (
            <div className="flex items-center gap-2">
              <div className="w-12 h-9 rounded-lg overflow-hidden bg-surface-800 shrink-0">
                <img src={thumbnailPreview} alt="" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs text-slate-500">1 file</span>
            </div>
          )}
          {thumbnailUploading && <span className="text-xs text-brand-400">Uploading...</span>}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={submitting}
          className="flex-1 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all text-sm disabled:opacity-50">
          {submitting ? 'Creating...' : 'Create Project'}
        </button>
        <button type="button" onClick={onCancel}
          className="flex-1 py-2.5 bg-surface-900 text-slate-300 font-medium rounded-xl hover:bg-surface-700 transition-all text-sm">
          Cancel
        </button>
      </div>

      <button type="button" onClick={onBack} className="text-xs text-slate-500 hover:text-slate-300 transition-colors text-center w-full">
        Choose a different source
      </button>
    </form>
  );
}

function GitHubForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, thumbnailPreview, onThumbnailChange, thumbnailUploading }) {
  return (
    <BaseForm form={form} onChange={onChange} onSubmit={onSubmit} submitting={submitting}
      onBack={onBack} onCancel={onCancel} customType={customType} onCustomTypeChange={onCustomTypeChange}
      thumbnailPreview={thumbnailPreview} onThumbnailChange={onThumbnailChange} thumbnailUploading={thumbnailUploading}>

      {form.repo_name && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-green-500/10 border border-green-500/20 mb-1">
          <GitBranch className="w-4 h-4 text-green-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-green-400 font-semibold">Repository linked</p>
            <p className="text-xs text-green-300/70 truncate">{form.repo_name}</p>
          </div>
          <span className="ml-auto text-green-400 text-sm shrink-0">&check;</span>
        </div>
      )}

      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center text-brand-400">
          <GitBranch className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">GitHub Project</p>
          <p className="text-xs text-slate-500">
            {form.repo_name ? 'Fill in the details below' : 'Enter your GitHub project details'}
          </p>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">GitHub Repo URL</label>
        <input type="url" name="repo_url" value={form.repo_url} onChange={onChange}
          className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm"
          placeholder="https://github.com/username/repo" />
      </div>
    </BaseForm>
  );
}

function FigmaForm({ form, setForm, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, thumbnailPreview, onThumbnailChange, thumbnailUploading }) {
  const [availableFiles, setAvailableFiles] = useState([]);
  const [hasTeams, setHasTeams] = useState(false);
  const [modalLoading, setModalLoading] = useState(true);
  const [selectedKeys, setSelectedKeys] = useState(new Set());
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');

  const [pasteUrl, setPasteUrl] = useState('');
  const [validatingUrl, setValidatingUrl] = useState(false);
  const [validatedFile, setValidatedFile] = useState(null);
  const [pasteError, setPasteError] = useState('');

  useEffect(() => {
    api.get('/figma/files/')
      .then((res) => {
        setAvailableFiles(res.data.files || []);
        setHasTeams(res.data.has_teams || false);
      })
      .catch(() => {
        setAvailableFiles([]);
        setHasTeams(false);
      })
      .finally(() => setModalLoading(false));
  }, []);

  const toggleSelectFile = (fileKey) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(fileKey)) next.delete(fileKey);
      else next.add(fileKey);
      return next;
    });
  };

  const handleValidateUrl = async () => {
    if (!pasteUrl.trim()) return;
    setValidatingUrl(true);
    setPasteError('');
    setValidatedFile(null);
    try {
      const res = await api.post('/figma/files/validate/', { url: pasteUrl.trim() });
      setValidatedFile(res.data);
    } catch (err) {
      setPasteError(err.response?.data?.detail || 'Failed to validate file');
    } finally {
      setValidatingUrl(false);
    }
  };

  const handleCreateProjects = async () => {
    if (selectedKeys.size === 0 && !validatedFile) return;
    setImporting(true);
    setError('');

    try {
      const filesToImport = validatedFile
        ? [validatedFile]
        : availableFiles.filter((f) => selectedKeys.has(f.file_key));

      const importRes = await api.post('/figma/files/import/', { files: filesToImport });

      const imported = importRes.data?.imported || [];
      for (const file of imported) {
        await api.post('/projects/', {
          source: 'figma',
          project_type: 'design',
          title: file.file_name,
          repo_url: file.figma_url || `https://www.figma.com/file/${file.file_key}`,
          description: '',
          technologies: '',
          demo_url: '',
          og_image_url: file.thumbnail_url || '',
        });
      }

      onCreated();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create project');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-5 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
          <PenTool className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">Figma Design File</p>
          <p className="text-xs text-slate-500">Browse or paste a file URL</p>
        </div>
      </div>

      {modalLoading ? (
        <div className="text-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-purple-400 mx-auto" />
        </div>
      ) : availableFiles.length === 0 && !hasTeams ? (
        <div>
          <div className="text-center py-4">
            <FileText className="w-12 h-12 text-slate-700 mx-auto mb-2" />
            <p className="text-sm text-slate-400">Paste a Figma file URL to create a project</p>
          </div>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={pasteUrl}
              onChange={(e) => { setPasteUrl(e.target.value); setValidatedFile(null); setPasteError(''); }}
              placeholder="https://www.figma.com/file/..."
              className="flex-1 bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
              onKeyDown={(e) => { if (e.key === 'Enter' && pasteUrl.trim()) handleValidateUrl(); }}
            />
            <button
              onClick={handleValidateUrl}
              disabled={!pasteUrl.trim() || validatingUrl}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white font-medium rounded-xl hover:bg-purple-500 transition-all disabled:opacity-50 text-sm shrink-0"
            >
              {validatingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link className="w-4 h-4" />}
              {validatingUrl ? '...' : 'Add'}
            </button>
          </div>
          {pasteError && <p className="text-xs text-red-400 mb-2">{pasteError}</p>}
          {validatedFile && (
            <div className="flex items-center gap-3 p-3 rounded-xl border border-purple-500/20 bg-purple-500/10">
              <div className="w-10 h-8 rounded-lg overflow-hidden bg-surface-800 shrink-0">
                {validatedFile.thumbnail_url ? (
                  <img src={validatedFile.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PenTool className="w-4 h-4 text-slate-600" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{validatedFile.file_name}</p>
                <p className="text-xs text-slate-500 truncate">{validatedFile.file_key}</p>
              </div>
              <Check className="w-4 h-4 text-purple-400 shrink-0" />
            </div>
          )}
        </div>
      ) : availableFiles.length === 0 ? (
        <div className="text-center py-8">
          <FileText className="w-12 h-12 text-slate-700 mx-auto mb-2" />
          <p className="text-sm text-slate-400">No Figma files found</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {availableFiles.map((file) => (
            <button
              key={file.file_key}
              type="button"
              onClick={() => toggleSelectFile(file.file_key)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                selectedKeys.has(file.file_key)
                  ? 'bg-purple-500/10 border-purple-500/30'
                  : 'bg-surface-800/50 border-white/5 hover:border-white/10'
              }`}
            >
              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                selectedKeys.has(file.file_key)
                  ? 'bg-purple-500 border-purple-500'
                  : 'border-slate-600'
              }`}>
                {selectedKeys.has(file.file_key) && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className="w-12 h-9 rounded-lg overflow-hidden bg-surface-800 shrink-0">
                {file.thumbnail_url ? (
                  <img src={file.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PenTool className="w-4 h-4 text-slate-600" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{file.file_name}</p>
                <p className="text-xs text-slate-500 truncate">
                  {file.team_name || 'Personal Drafts'}
                  {file.project_name && ` / ${file.project_name}`}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5">
        <p className="text-xs text-slate-500">
          {validatedFile ? '1 file ready' : `${selectedKeys.size} file${selectedKeys.size !== 1 ? 's' : ''} selected`}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-all">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreateProjects}
            disabled={(selectedKeys.size === 0 && !validatedFile) || importing}
            className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-medium rounded-xl hover:from-purple-500 hover:to-purple-600 transition-all disabled:opacity-50 text-sm"
          >
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {importing ? 'Creating...' : `Create Project${selectedKeys.size > 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function ManualForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, thumbnailPreview, onThumbnailChange, thumbnailUploading }) {
  return (
    <BaseForm form={form} onChange={onChange} onSubmit={onSubmit} submitting={submitting}
      onBack={onBack} onCancel={onCancel} customType={customType} onCustomTypeChange={onCustomTypeChange}
      thumbnailPreview={thumbnailPreview} onThumbnailChange={onThumbnailChange} thumbnailUploading={thumbnailUploading}>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center text-slate-400">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">Manual Project</p>
          <p className="text-xs text-slate-500">Enter your project details</p>
        </div>
      </div>
    </BaseForm>
  );
}