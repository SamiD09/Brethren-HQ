import ProjectTypeSelect from './ProjectTypeSelect';
import { TYPE_OPTIONS } from '../../../utils/badges';

export default function BaseForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, children, thumbnailPreview, onThumbnailChange, thumbnailUploading }) {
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
