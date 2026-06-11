import { useState, useEffect } from 'react';
import { GitBranch, PenTool, FileText } from 'lucide-react';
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
  const [repos, setRepos] = useState([]);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);
  const [customType, setCustomType] = useState('');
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
      if (form.demo_url) {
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
              <p className="text-sm text-slate-400 mb-5">Choose the project source:</p>
              <div className="space-y-2.5">
                {sources.map((s) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectSource(s.id)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl bg-surface-900/50 border border-white/5 hover:border-brand-500/30 hover:bg-surface-900 transition-all text-left group"
                    >
                      <div className="w-11 h-11 rounded-xl bg-surface-800 flex items-center justify-center text-slate-400 group-hover:text-brand-400 group-hover:bg-brand-500/10 transition-all">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{s.label}</p>
                        <p className="text-xs text-slate-500">{s.desc}</p>
                      </div>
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
                              title: repo.name,
                              repo_name: repo.name,
                              repo_url: repo.html_url,
                              repo_id: repo.id,
                              demo_url: '',
                              description: repo.description || '',
                              technologies: '',
                            });
                            setShowManualForm(true);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-all ${
                            form.repo_id === repo.id
                              ? 'border-brand-500/40 bg-brand-500/10'
                              : 'border-white/5 bg-surface-900 hover:border-white/10'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-white truncate">{repo.full_name}</span>
                            {repo.language && (
                              <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-800 text-slate-400">
                                {repo.language}
                              </span>
                            )}
                          </div>
                          {repo.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-1">{repo.description}</p>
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
            />
          )}

          {/* Figma flow */}
          {sourceType === 'figma' && !showManualForm && (
            <div className="text-center py-4">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-surface-700 flex items-center justify-center">
                <PenTool className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Figma Integration</h3>
              <p className="text-sm text-slate-400 mb-6 max-w-xs mx-auto">Figma import will be available soon.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button disabled
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-surface-700 text-slate-500 font-semibold rounded-xl text-sm cursor-not-allowed">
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
          )}

          {/* Figma manual form */}
          {sourceType === 'figma' && showManualForm && (
            <FigmaForm
              form={form}
              onChange={handleChange}
              onSubmit={handleSubmit}
              submitting={submitting}
              onBack={backToSources}
              onCancel={onClose}
              customType={customType}
              onCustomTypeChange={setCustomType}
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

function BaseForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, children }) {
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

function GitHubForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange }) {
  return (
    <BaseForm form={form} onChange={onChange} onSubmit={onSubmit} submitting={submitting}
      onBack={onBack} onCancel={onCancel} customType={customType} onCustomTypeChange={onCustomTypeChange}>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center text-brand-400">
          <GitBranch className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">GitHub Project</p>
          <p className="text-xs text-slate-500">Enter your GitHub project details</p>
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

function FigmaForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange }) {
  return (
    <BaseForm form={form} onChange={onChange} onSubmit={onSubmit} submitting={submitting}
      onBack={onBack} onCancel={onCancel} customType={customType} onCustomTypeChange={onCustomTypeChange}>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center text-purple-400">
          <PenTool className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">Figma Project</p>
          <p className="text-xs text-slate-500">Enter your Figma project details</p>
        </div>
      </div>
    </BaseForm>
  );
}

function ManualForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange }) {
  return (
    <BaseForm form={form} onChange={onChange} onSubmit={onSubmit} submitting={submitting}
      onBack={onBack} onCancel={onCancel} customType={customType} onCustomTypeChange={onCustomTypeChange}>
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