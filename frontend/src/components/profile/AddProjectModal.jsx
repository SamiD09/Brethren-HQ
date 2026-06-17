import { useState } from 'react';
import api from '../../services/api';
import { useFormState } from '../../hooks/useFormState';
import { required, isValidUrl } from '../../utils/validators';
import Modal from '../shared/Modal';
import GitHubForm from './forms/GitHubForm';
import FigmaForm from './forms/FigmaForm';
import ManualForm from './forms/ManualForm';
import ProjectSourcePicker from '../projects/ProjectSourcePicker';
import GitHubRepoPicker from '../projects/GitHubRepoPicker';
import FigmaFilePicker from '../projects/FigmaFilePicker';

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
          if (!res.data.connected) { setGithubConnected(false); return; }
          setGithubConnected(true);
          return api.get('/github/repos/').then((r) => setRepos(r.data)).catch((err) => {
            setError(err.response?.data?.detail || 'Failed to load repositories');
          });
        })
        .catch(() => setGithubConnected(false))
        .finally(() => setChecking(false));
    }

    if (id === 'figma') {
      setChecking(true);
      api.get('/figma/status/')
        .then((res) => {
          if (!res.data.connected) { setFigmaConnected(false); return; }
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
    if (!projectType && !customType) { setError('Please select or type a project type'); return; }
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
        const uploadRes = await api.post('/upload/thumbnail/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        ogImageUrl = uploadRes.data.url;
        setThumbnailUploading(false);
      }
      if (!ogImageUrl && form.demo_url) {
        try {
          const ogRes = await api.post('/preview/og-image/', { url: form.demo_url });
          ogImageUrl = ogRes.data.og_image || '';
        } catch (e) { /* ignore */ }
      }
      const finalProjectType = customType.trim() || form.project_type;
      await api.post('/projects/', { ...form, project_type: finalProjectType, og_image_url: ogImageUrl, title: form.title || 'Untitled Project' });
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
    } catch { setError('Failed to initiate GitHub connection'); }
  };

  const connectFigma = async () => {
    try {
      const res = await api.post('/figma/connect/');
      window.location.href = res.data.url;
    } catch { setError('Failed to initiate Figma connection'); }
  };

  const backToSources = () => { setSourceType(null); setShowManualForm(false); setError(''); };

  const formProps = {
    form, setForm, onChange: handleChange, onSubmit: handleSubmit, submitting,
    onBack: backToSources, onCancel: onClose,
    customType, onCustomTypeChange: setCustomType,
    thumbnailPreview, onThumbnailChange: handleThumbnailChange, thumbnailUploading,
  };

  return (
    <Modal isOpen onClose={onClose} title="Add New Project">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-5">{error}</div>
      )}

      {!sourceType && <ProjectSourcePicker onSelect={selectSource} />}

      {sourceType === 'github' && !showManualForm && (
        <GitHubRepoPicker
          loading={checking}
          connected={githubConnected}
          repos={repos}
          form={form}
          onSelectRepo={(repo) => {
            setForm({
              source: 'github', project_type: '',
              title: repo.name.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
              repo_name: repo.full_name, repo_url: repo.html_url, repo_id: repo.id,
              demo_url: '', description: repo.description || '', technologies: repo.language ? repo.language : '',
            });
            setShowManualForm(true);
          }}
          onConnect={connectGitHub}
          onManualEntry={() => setShowManualForm(true)}
          onBack={backToSources}
        />
      )}

      {sourceType === 'github' && showManualForm && <GitHubForm {...formProps} />}

      {sourceType === 'figma' && !showManualForm && (
        <FigmaFilePicker
          loading={checking}
          connected={figmaConnected}
          files={figmaFiles}
          onSelectFile={(file) => {
            setForm({
              source: 'figma', project_type: '',
              title: file.file_name.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
              repo_name: '', repo_url: file.figma_url, repo_id: null,
              demo_url: '', description: file.description || '', technologies: '',
            });
            setShowManualForm(true);
          }}
          onConnect={connectFigma}
          onManualEntry={() => setShowManualForm(true)}
          onBack={backToSources}
        />
      )}

      {sourceType === 'figma' && showManualForm && <FigmaForm onCreated={onCreated} onCancel={onClose} />}

      {sourceType === 'manual' && <ManualForm {...formProps} />}
    </Modal>
  );
}
