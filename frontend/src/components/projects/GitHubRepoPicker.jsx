import { GitBranch } from 'lucide-react';

export default function GitHubRepoPicker({
  loading, connected, repos, form,
  onSelectRepo, onConnect, onManualEntry, onBack,
}) {
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="w-10 h-10 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-slate-400">Checking GitHub connection...</p>
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="text-center py-4">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-surface-700 flex items-center justify-center">
          <GitBranch className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="text-base font-bold text-white mb-2">Connect GitHub?</h3>
        <p className="text-sm text-slate-400 mb-6">Import repositories to create projects faster.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={onConnect}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all text-sm">
            <GitBranch className="w-4 h-4" /> Connect GitHub
          </button>
          <button onClick={onManualEntry}
            className="px-5 py-2.5 bg-surface-700 text-slate-300 font-medium rounded-xl hover:bg-surface-600 transition-all text-sm">
            Continue manually
          </button>
        </div>
        <button onClick={onBack} className="mt-5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
          Choose a different source
        </button>
      </div>
    );
  }

  return (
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
              onClick={() => onSelectRepo(repo)}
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
        <button onClick={onManualEntry} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
          Or enter details manually
        </button>
        <button onClick={onBack} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
          Choose a different source
        </button>
      </div>
    </div>
  );
}
