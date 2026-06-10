import { useState, useEffect } from 'react';
import { GitBranch, Link2Off, RefreshCw, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import ConfirmationModal from '../shared/ConfirmationModal';

export default function GitHubTab() {
  const [status, setStatus] = useState({ connected: false });
  const [loading, setLoading] = useState(true);
  const [tokenError, setTokenError] = useState('');
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);

  const fetchStatus = async () => {
    try {
      const res = await api.get('/github/status/');
      setStatus(res.data);
      setTokenError('');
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
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-6">
            {status.github_avatar ? (
              <img
                src={status.github_avatar}
                alt={status.github_username}
                loading="lazy"
                className="w-16 h-16 rounded-full"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center">
                <GitBranch className="w-8 h-8 text-white" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-green-400">Connected</span>
                <span className="text-white font-semibold">@{status.github_username}</span>
              </div>
              {status.public_repos !== undefined && (
                <p className="text-sm text-slate-400">{status.public_repos} public repositories</p>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-400 mb-4">
            Your GitHub link: https://github.com/{status.github_username}
          </p>

          <div className="flex gap-3">
            <button onClick={handleConnect}
              className="flex items-center gap-2 px-4 py-2 bg-brand-600/20 text-brand-400 text-sm font-medium rounded-xl hover:bg-brand-600/30 transition-all">
              <RefreshCw className="w-4 h-4" />
              Reconnect
            </button>
            <button onClick={() => setShowDisconnectConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 text-sm font-medium rounded-xl hover:bg-red-500/20 transition-all">
              <Link2Off className="w-4 h-4" />
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className="glass rounded-2xl p-8 text-center">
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
