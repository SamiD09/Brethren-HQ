import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { BADGE_MAP, BADGE_LABEL, TYPE_OPTIONS } from '../../utils/badges';
import { useFormState } from '../../hooks/useFormState';
import { required, isValidUrl } from '../../utils/validators';
import Modal from '../shared/Modal';
import ConfirmationModal from '../shared/ConfirmationModal';

export default function EditProjectModal({ project, onClose, onUpdated }) {
  const standardTypes = TYPE_OPTIONS.map(o => o.value);
  const isCustomType = project.project_type && !standardTypes.includes(project.project_type);
  const { form, handleChange, errors, validate } = useFormState({
    title: project.title || '',
    project_type: isCustomType ? 'other' : (project.project_type || 'other'),
    repo_url: project.repo_url || '',
    demo_url: project.demo_url || '',
    description: project.description || '',
    technologies: project.technologies || '',
    is_public: project.is_public ?? true,
  });
  const [customType, setCustomType] = useState(isCustomType ? project.project_type : '');
  const [submitting, setSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate({
      title: required('Title is required'),
      demo_url: isValidUrl('Invalid demo URL'),
      repo_url: isValidUrl('Invalid GitHub URL'),
    })) return;
    setSubmitting(true);
    setError('');

    try {
      const payload = { ...form, project_type: form.project_type === 'other' && customType ? customType : form.project_type };
      if (form.demo_url) {
        try {
          const ogRes = await api.post('/preview/og-image/', { url: form.demo_url });
          if (ogRes.data.og_image) {
            payload.og_image_url = ogRes.data.og_image;
          }
        } catch (e) { console.warn('OG image fetch failed', e); }
      }

      await api.put(`/projects/${project.id}/`, payload);
      onUpdated();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/projects/${project.id}/`);
      onUpdated();
    } catch (err) {
      setError('Failed to delete project');
      setShowDeleteConfirm(false);
    }
  };

  const inputClass = (name) =>
    `w-full bg-surface-900 border ${errors[name] ? 'border-red-500/50' : 'border-white/5'} rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm`;

  return (
    <Modal isOpen onClose={onClose} title="Edit Project">
      <ConfirmationModal
        isOpen={showDeleteConfirm}
        title="Delete Project"
        message={`This action cannot be undone. Are you sure you want to delete "${project.title}"?`}
        confirmText="Delete"
        isDangerous={true}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl">{error}</div>
        )}

        {project.project_type && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Source:</span>
            <span className="capitalize">{project.source || 'manual'}</span>
            <span className="text-slate-600 mx-1">|</span>
            <span>Type:</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${BADGE_MAP[project.project_type] || BADGE_MAP.other}`}>
              {BADGE_LABEL[project.project_type] || project.project_type}
            </span>
          </div>
        )}

        {project.og_image_url && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Current Preview</label>
            <img src={project.og_image_url} alt="Preview" loading="lazy" className="w-full aspect-video object-cover rounded-xl" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Project Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-all ${
                  form.project_type === opt.value
                    ? 'border-brand-500/40 bg-brand-500/10 text-brand-400'
                    : 'border-white/5 bg-surface-900 text-slate-400 hover:border-white/10'
                }`}
              >
                <input
                  type="radio"
                  name="project_type"
                  value={opt.value}
                  checked={form.project_type === opt.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                {opt.label}
              </label>
            ))}
          </div>
          {form.project_type === 'other' && (
            <input
              type="text"
              value={customType}
              onChange={(e) => setCustomType(e.target.value)}
              placeholder="e.g. Chrome Extension, Game, Plugin"
              maxLength={20}
              className="mt-2 w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm"
            />
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Project Title <span className="text-red-400">*</span></label>
          <input type="text" name="title" value={form.title} onChange={handleChange} className={inputClass('title')} />
          {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">GitHub URL <span className="text-slate-500 font-normal">(optional)</span></label>
          <input type="url" name="repo_url" value={form.repo_url} onChange={handleChange} className={inputClass('repo_url')} />
          {errors.repo_url && <p className="text-xs text-red-400 mt-1">{errors.repo_url}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Demo URL <span className="text-slate-500 font-normal">(optional)</span></label>
          <input type="url" name="demo_url" value={form.demo_url} onChange={handleChange} className={inputClass('demo_url')} />
          {errors.demo_url && <p className="text-xs text-red-400 mt-1">{errors.demo_url}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Technologies <span className="text-slate-500 font-normal">(comma separated)</span></label>
          <input type="text" name="technologies" value={form.technologies} onChange={handleChange} className={inputClass('technologies')}
            placeholder="e.g. React, Django, PostgreSQL, TailwindCSS" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Description <span className="text-slate-500 font-normal">(optional)</span></label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={3}
            className={inputClass('description')} />
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" name="is_public" checked={form.is_public} onChange={handleChange}
            className="w-4 h-4 rounded border-white/10 bg-surface-900 text-brand-600 focus:ring-brand-500" />
          <span className="text-sm text-slate-300">Public project</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting}
            className="flex-1 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all text-sm disabled:opacity-50">
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={onClose}
            className="flex-1 py-2.5 bg-surface-900 text-slate-300 font-medium rounded-xl hover:bg-surface-700 transition-all text-sm">
            Cancel
          </button>
          <button type="button" onClick={handleDelete} aria-label="Delete project"
            className="flex items-center gap-1.5 px-4 py-2.5 bg-red-500/10 text-red-400 font-medium rounded-xl hover:bg-red-500/20 transition-all text-sm">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </form>
    </Modal>
  );
}