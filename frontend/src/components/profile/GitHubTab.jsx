import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, Link2Off, RefreshCw, AlertCircle, ExternalLink, Globe, FolderGit2, Loader2 } from 'lucide-react';
import api from '../../services/api';
import ConfirmationModal from '../shared/ConfirmationModal';
import { BADGE_MAP, BADGE_LABEL } from '../../utils/badges';

export default function GitHubTab() {
  const [status, setStatus] = useState({ connected: false });
  const [loading, setLoading] = useState(true);
  const [tokenError, setTokenError] = useState('');
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [githubProjects, setGithubProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const fetchStatus = async () => {
    try {
      const res = await api.get('/github/status/');
      setStatus(res.data);
      setTokenError('');
      if (res.data.connected) {
        fetchGithubProjects();
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setTokenError('Your GitHub token has expired or lacks required permissions. Please reconnect.');
      } else {
        console.error('Failed to fetch GitHub status', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchGithubProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await api.get('/projects/my_projects/');
      const allProjects = res.data.results || res.data || [];
      setGithubProjects(allProjects.filter(p => p.source === 'github'));
    } catch (err) {
      console.error('Failed to fetch GitHub projects', err);
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleConnect = async () => {
    try {
      const res = await api.post('/github/connect/', { next: `${window.location.origin}/brothers` });
      window.location.href = res.data.url;
    } catch (err) {
      console.error('Failed to connect GitHub', err);
    }
  };

  const confirmDisconnect = async () => {
    try {
      await api.post('/github/disconnect/');
      setStatus({ connected: false });
      setGithubProjects([]);
      setShowDisconnectConfirm(false);
    } catch (err) {
      console.error('Failed to disconnect GitHub', err);
      setShowDisconnectConfirm(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 w-48 bg-white/5 rounded-xl" />
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/5" />
            <div className="space-y-2">
              <div className="h-4 w-32 bg-white/5 rounded" />
              <div className="h-3 w-20 bg-white/5 rounded" />
            </div>
          </div>
          <div className="h-4 w-48 bg-white/5 rounded" />
          <div className="h-10 w-36 bg-white/5 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center">
          <GitBranch className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">GitHub Account</h3>
          <p className="text-sm text-slate-400">Manage your GitHub integration</p>
        </div>
      </div>

      {tokenError && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-6 flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-amber-400 font-medium">{tokenError}</p>
            <button onClick={handleConnect} className="text-xs text-amber-300 hover:text-amber-200 mt-2 underline">
              Reconnect GitHub &rarr;
            </button>
          </div>
        </div>
      )}

      {status.connected ? (
        <div className="glass rounded-2xl p-4 mb-6">
          <div className="flex items-center gap-3">
            {status.github_avatar ? (
              <img
                src={status.github_avatar}
                alt={status.github_username}
                loading="lazy"
                className="w-10 h-10 rounded-full shrink-0 ring-2 ring-green-500/30"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                <GitBranch className="w-5 h-5 text-slate-400" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
                <span className="text-sm font-semibold text-white">@{status.github_username}</span>
                <span className="text-xs text-green-400 font-medium">Connected</span>
              </div>
              {status.github_email ? (
                <p className="text-xs text-slate-500 mt-0.5">{status.github_email}</p>
              ) : (
                <p className="text-xs text-slate-600 mt-0.5">No public email</p>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleConnect}
                title="Reconnect GitHub"
                className="p-2 rounded-lg text-slate-500 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowDisconnectConfirm(true)}
                title="Disconnect GitHub"
                className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <Link2Off className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass rounded-2xl p-8 text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-surface-800 flex items-center justify-center mx-auto mb-4">
            <GitBranch className="w-8 h-8 text-slate-500" />
          </div>
          <p className="text-slate-400 mb-2">Not Connected</p>
          <p className="text-sm text-slate-500 mb-6">
            Connect your GitHub account to showcase your projects.
          </p>
          <button onClick={handleConnect}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#24292f] text-white text-sm font-semibold rounded-xl hover:bg-[#1b1f23] transition-all"
          >
            <GitBranch className="w-4 h-4" />
            Connect GitHub Account
          </button>
        </div>
      )}

      {/* GitHub-sourced projects */}
      {status.connected && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <FolderGit2 className="w-5 h-5 text-brand-400" />
            <h4 className="text-base font-bold text-white">GitHub Projects</h4>
          </div>

          {loadingProjects ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          ) : githubProjects.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center">
              <Globe className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No GitHub-sourced projects yet.</p>
              <p className="text-xs text-slate-600 mt-1">Import a repository when adding a new project.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {githubProjects.map((project) => (
                <Link key={project.id} to={`/project/${project.id}`} className="glass rounded-2xl p-5 card-hover group block">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h5 className="font-[family-name:var(--font-display)] text-sm font-bold text-white truncate group-hover:text-brand-300 transition-colors">
                      {project.title || project.repo_name}
                    </h5>
                    {project.project_type && (
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${BADGE_MAP[project.project_type] || BADGE_MAP.other}`}>
                        {BADGE_LABEL[project.project_type] || project.project_type}
                      </span>
                    )}
                  </div>
                  {project.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{project.description}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <GitBranch className="w-3 h-3" />
                    <span className="truncate">{project.repo_name || project.repo_url}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmationModal
        isOpen={showDisconnectConfirm}
        title="Disconnect GitHub"
        message="Are you sure? You can reconnect at any time."
        confirmText="Disconnect"
        isDangerous={true}
        onConfirm={confirmDisconnect}
        onCancel={() => setShowDisconnectConfirm(false)}
      />
    </div>
  );
}
