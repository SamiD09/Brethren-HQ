import { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import api from '../../services/api';

const badgeMap = {
  github: 'text-brand-400 bg-brand-500/10',
  figma: 'text-purple-400 bg-purple-500/10',
  web: 'text-sky-400 bg-sky-500/10',
  mobile: 'text-emerald-400 bg-emerald-500/10',
  api: 'text-amber-400 bg-amber-500/10',
  cli: 'text-slate-400 bg-slate-500/10',
  design: 'text-pink-400 bg-pink-500/10',
  docs: 'text-cyan-400 bg-cyan-500/10',
  other: 'text-slate-400 bg-slate-500/10',
};
const badgeLabel = {
  github: 'GitHub', figma: 'Figma', web: 'Web App',
  mobile: 'Mobile App', api: 'API / Library', cli: 'CLI Tool',
  design: 'Design / UI', docs: 'Documentation', other: 'Other',
};

const typeOptions = [
  { value: 'web', label: 'Web App' },
  { value: 'mobile', label: 'Mobile App' },
  { value: 'api', label: 'API / Library' },
  { value: 'cli', label: 'CLI Tool' },
  { value: 'design', label: 'Design / UI' },
  { value: 'docs', label: 'Documentation' },
  { value: 'other', label: 'Other' },
];

export default function EditProjectModal({ project, onClose, onUpdated }) {
  const [form, setForm] = useState({
    title: project.title || '',
    project_type: project.project_type || 'other',
    repo_name: project.repo_name || '',
    repo_url: project.repo_url || '',
    demo_url: project.demo_url || '',
    description: project.description || '',
    is_public: project.is_public ?? true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = { ...form };
      if (form.demo_url !== project.demo_url && form.demo_url) {
        try {
          const ogRes = await api.post('/preview/og-image/', { url: form.demo_url });
          if (ogRes.data.og_image) {
            payload.og_image_url = ogRes.data.og_image;
          }
        } catch {}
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
    if (!window.confirm('Delete this project permanently?')) return;
    try {
      await api.delete(`/projects/${project.id}/`);
      onUpdated();
    } catch (err) {
      setError('Failed to delete project');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-surface-800 rounded-3xl w-full max-w-lg border border-white/10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-xl font-bold text-white">Edit Project</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl">{error}</div>
          )}

          {project.project_type && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Source:</span>
              <span className="capitalize">{project.source || 'manual'}</span>
              <span className="text-slate-600 mx-1">|</span>
              <span>Type:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badgeMap[project.project_type] || badgeMap.other}`}>
                {badgeLabel[project.project_type] || project.project_type}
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
              {typeOptions.map((opt) => (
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
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Project Title</label>
            <input type="text" name="title" value={form.title} onChange={handleChange}
              className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">GitHub URL <span className="text-slate-500 font-normal">(optional)</span></label>
            <input type="url" name="repo_url" value={form.repo_url} onChange={handleChange}
              className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Demo URL <span className="text-slate-500 font-normal">(optional)</span></label>
            <input type="url" name="demo_url" value={form.demo_url} onChange={handleChange}
              className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Description <span className="text-slate-500 font-normal">(optional)</span></label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3}
              className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm resize-none" />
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
            <button type="button" onClick={handleDelete}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-red-500/10 text-red-400 font-medium rounded-xl hover:bg-red-500/20 transition-all text-sm">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}