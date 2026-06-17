import { useSearchParams, Link } from 'react-router-dom';
import { ShieldX } from 'lucide-react';

export default function AccessDeniedPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px]" />

      <div className="glass-strong rounded-3xl p-8 sm:p-12 w-full max-w-md relative z-10 border border-white/10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center mx-auto mb-6">
          <ShieldX className="w-8 h-8 text-white" />
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white mb-3">
          Access Denied
        </h1>
        {email && (
          <p className="text-slate-400 text-sm mb-2">
            Attempted login with <span className="text-white font-medium">{email}</span>
          </p>
        )}
        <p className="text-slate-400 text-sm mb-8">
          This email is not authorized to access Brethren HQ. Contact the administrator to request access.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all duration-300"
        >
          Back to Login
        </Link>
      </div>
    </div>
  );
}
