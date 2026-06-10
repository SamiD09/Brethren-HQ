import { useState, useEffect } from 'react';
import { GitBranch, Link2, Link2Off } from 'lucide-react';
import api from '../../services/api';

export default function GitHubTab() {
  const [status, setStatus] = useState({ connected: false });
  const [loading, setLoading] = useState(true);
  const [disconnecting, setDisconnecting] = useState(false);

  const fetchStatus = async () => {
    try {
      const res = await api.get('/github/status/');
      setStatus(res.data);
    } catch (err) {
      console.error('Failed to fetch GitHub status', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect your GitHub account?')) return;
    setDisconnecting(true);
    try {
      await api.post('/github/disconnect/');
      setStatus({ connected: false });
    } catch (err) {
      console.error('Failed to disconnect GitHub', err);
    } finally {
      setDisconnecting(false);
    }
  };

  if (loading) {
    return <div className="text-center text-slate-400 py-12">Loading...</div>;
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

          <button
            onClick={handleDisconnect}
            disabled={disconnecting}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 text-sm font-medium rounded-xl hover:bg-red-500/20 transition-all disabled:opacity-50"
          >
            <Link2Off className="w-4 h-4" />
            {disconnecting ? 'Disconnecting...' : 'Disconnect GitHub'}
          </button>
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
          <button onClick={async () => {
            try {
              const res = await api.post('/github/connect/', { next: `${window.location.origin}/brothers` });
              window.location.href = res.data.url;
            } catch (err) {
              console.error('Failed to connect GitHub', err);
            }
          }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#24292f] text-white text-sm font-semibold rounded-xl hover:bg-[#1b1f23] transition-all"
          >
            <GitBranch className="w-4 h-4" />
            Connect GitHub Account
          </button>
        </div>
      )}
    </div>
  );
}
