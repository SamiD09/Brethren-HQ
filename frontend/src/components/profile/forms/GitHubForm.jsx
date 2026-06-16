import { GitBranch } from 'lucide-react';
import BaseForm from './BaseForm';

export default function GitHubForm({ form, onChange, onSubmit, submitting, onBack, onCancel, customType, onCustomTypeChange, thumbnailPreview, onThumbnailChange, thumbnailUploading }) {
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
