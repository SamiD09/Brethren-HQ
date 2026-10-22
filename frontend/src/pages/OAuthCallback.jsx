import { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ArrowRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function OAuthCallback() {
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [username, setUsername] = useState('');
  const { handleOAuthCallback } = useContext(AuthContext);
  const navigate = useNavigate();
  const navTimerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const exchange = async () => {
      try {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        delete api.defaults.headers['Authorization'];

        const tokenRes = await api.post('/auth/oauth/token/');

        if (cancelled) return;

        localStorage.setItem('access_token', tokenRes.data.access);
        localStorage.setItem('refresh_token', tokenRes.data.refresh);
        api.defaults.headers['Authorization'] = `Bearer ${tokenRes.data.access}`;

        const userRes = await handleOAuthCallback();

        if (cancelled) return;

        const name = userRes?.username || tokenRes.data.user?.username || 'Brother';
        setUsername(name);
        setStatus('success');

        localStorage.setItem('login_welcome', 'true');

        navTimerRef.current = setTimeout(() => {
          navigate('/', { replace: true });
        }, 2500);
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        setErrorMsg(
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Authentication failed. Please try logging in again.'
        );
      }
    };

    exchange();
    return () => { cancelled = true; clearTimeout(navTimerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-[100px]" />

      <div className="glass-strong rounded-3xl p-8 sm:p-12 w-full max-w-md relative z-10 border border-white/10 glow-brand text-center">
        {status === 'loading' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white mb-2">
              Completing Login
            </h2>
            <p className="text-slate-400 text-sm">
              Please wait while we authenticate you...
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center mx-auto mb-6 animate-fade-in">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white mb-2">
              Login Confirmed
            </h2>
            <p className="text-emerald-400 text-lg font-medium mb-1">
              Welcome, {username}!
            </p>
            <p className="text-slate-400 text-sm">
              Redirecting you to the Brotherhood...
            </p>
            <div className="mt-6 w-8 h-8 mx-auto border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white mb-2">
              Login Failed
            </h2>
            <p className="text-red-400 text-sm mb-6">
              {errorMsg}
            </p>
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all duration-300"
            >
              Back to Login
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
