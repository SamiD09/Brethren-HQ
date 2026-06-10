import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Crown, Lock } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError('Invalid credentials or access denied.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      {/* Background orbs */}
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
            <input
              type="text"
              required
              className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500/50 transition-colors"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="brother_name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand-500/50 transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all duration-300 flex items-center justify-center gap-2 mt-4"
          >
            <Lock className="w-4 h-4" />
            Authenticate
          </button>
        </form>

        <div className="mt-8 text-center border-t border-white/5 pt-6">
          <p className="text-xs text-slate-500">
            This is a private system. Access is by invitation only.
          </p>
        </div>
      </div>
    </div>
  );
}
