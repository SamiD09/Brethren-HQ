import { useState, useContext, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Crown, Lock } from 'lucide-react';

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function GitHubLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

function FigmaLogo() {
  return (
    <svg viewBox="0 0 38 57" fill="none" className="w-4 h-5">
      <path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z" fill="#1ABCFE"/>
      <path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z" fill="#0ACF83"/>
      <path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z" fill="#FF7262"/>
      <path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z" fill="#F24E1E"/>
      <path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z" fill="#A259FF"/>
    </svg>
  );
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const oauthError = searchParams.get('error');
    if (oauthError) {
      setError(`OAuth error: ${oauthError}`);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.message || 'Invalid credentials or access denied.';
      const errors = err?.response?.data;
      console.error('Login failed:', { detail, errors, status: err?.response?.status });
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-[100px]" />

      <div className="glass-strong rounded-3xl p-8 sm:p-12 w-full max-w-md relative z-10 border border-white/10 glow-brand">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center mb-4">
            <Crown className="w-7 h-7 text-white" />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-slate-400 text-sm text-center">Enter your credentials to access the Brotherhood.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl mb-6 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Username</label>
            <input type="text" required disabled={loading} className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500/50 transition-colors disabled:opacity-50" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="brother_name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
            <input type="password" required disabled={loading} className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500/50 transition-colors disabled:opacity-50" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all duration-300 flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed">
            <Lock className="w-4 h-4" />
            {loading ? 'Authenticating...' : 'Authenticate'}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-3 bg-surface-800 text-slate-500 text-xs">Or continue with</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <a href={`${API_BASE}/accounts/google/login/`} className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-white/10 bg-surface-800/50 hover:bg-surface-800 text-white transition-all text-xs font-medium" title="Sign in with Google">
            <GoogleLogo />
            <span className="hidden sm:inline">Google</span>
          </a>
          <a href={`${API_BASE}/accounts/github/login/`} className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-white/10 bg-surface-800/50 hover:bg-surface-800 text-white transition-all text-xs font-medium" title="Sign in with GitHub">
            <GitHubLogo />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a href={`${API_BASE}/accounts/figma/login/`} className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-white/10 bg-surface-800/50 hover:bg-surface-800 text-white transition-all text-xs font-medium" title="Sign in with Figma">
            <FigmaLogo />
            <span className="hidden sm:inline">Figma</span>
          </a>
        </div>

        <div className="mt-8 text-center border-t border-white/5 pt-6">
          <p className="text-xs text-slate-500">This is a private system. Access is by invitation only.</p>
        </div>
      </div>
    </div>
  );
}