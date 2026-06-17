import { useState, useEffect } from 'react';
import { GitBranch, PenTool, FileText, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { useFormState } from '../../hooks/useFormState';
import { required, isValidUrl } from '../../utils/validators';
import Modal from '../shared/Modal';
import GitHubForm from './forms/GitHubForm';
import FigmaForm from './forms/FigmaForm';
import ManualForm from './forms/ManualForm';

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
    project_type: '',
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
      project_type: '',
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
    const projectType = form.project_type === 'other' && customType ? customType : form.project_type;
    if (!projectType && !customType) {
      setError('Please select or type a project type');
      return;
    }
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
        } catch (e) { console.warn('OG image fetch failed', e); }
      }

      const finalProjectType = customType.trim() || form.project_type;

      await api.post('/projects/', {
        ...form,
        project_type: finalProjectType,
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

  const formProps = {
    form, setForm, onChange: handleChange, onSubmit: handleSubmit, submitting: submitting,
    onBack: backToSources, onCancel: onClose,
    customType, onCustomTypeChange: setCustomType,
    thumbnailPreview, onThumbnailChange: handleThumbnailChange, thumbnailUploading: thumbnailUploading,
  };

  return (
    <Modal isOpen onClose={onClose} title="Add New Project">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-5">{error}</div>
      )}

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
                  <GitBranch className="w-4 h-4" /> Connect GitHub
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
                          project_type: '',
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

      {sourceType === 'github' && showManualForm && <GitHubForm {...formProps} />}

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
                  <PenTool className="w-4 h-4" /> Connect Figma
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
                          project_type: '',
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

      {sourceType === 'figma' && showManualForm && (
        <FigmaForm onCreated={onCreated} onCancel={onClose} />
      )}

      {sourceType === 'manual' && <ManualForm {...formProps} />}
    </Modal>
  );
}
