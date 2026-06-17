import { Crown, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Brothers', href: '/brothers' },
    { label: 'Projects', href: '/projects' },
  ];

  return (
    <footer className="relative z-10 mt-auto">
      {/* Top gradient fade from page to footer */}
      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div
        className="relative"
        style={{
          background: 'rgba(6, 6, 16, 0.95)',
          borderTop: '1px solid rgba(255,255,255,0.04)',
        }}
      >
        {/* Subtle glow orb */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-brand-600/8 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 py-14">

          {/* Top row */}
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-10 mb-12">

            {/* Brand */}
            <div className="flex flex-col items-center md:items-start gap-3">
              <Link to="/" className="flex items-center gap-3 group">
                <div className="relative">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                    <Crown className="w-4 h-4 text-white" />
                  </div>
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 blur-md opacity-30 group-hover:opacity-50 transition-opacity" />
                </div>
                <span className="font-[family-name:var(--font-display)] font-bold text-lg text-white">
                  Brethren <span className="gradient-text">HQ</span>
                </span>
              </Link>
              <p className="text-xs text-slate-500 max-w-[200px] text-center md:text-left leading-relaxed">
                The private hub for the Brotherhood. Build, connect, and grow together.
              </p>
            </div>

            {/* Nav Links */}
            <div className="flex flex-col items-center md:items-start gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-600 mb-1">Navigate</p>
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-sm text-slate-500 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Community note */}
            <div className="flex flex-col items-center md:items-start gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-600 mb-1">Access</p>
              <p className="text-xs text-slate-500 max-w-[180px] text-center md:text-left leading-relaxed">
                This is a private platform. Access is by invitation only.
              </p>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                Members Only
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-white/5 mb-6" />

          {/* Bottom row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <p className="text-xs text-slate-600">
                &copy; {year} Brethren HQ. All rights reserved.
              </p>
              <div className="flex items-center gap-3">
                <Link to="/privacy" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">
                  Privacy
                </Link>
                <Link to="/terms" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">
                  Terms
                </Link>
              </div>
            </div>
            <p className="text-xs text-slate-700 flex items-center gap-1.5">
              Built with <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> by the Brotherhood
            </p>
          </div>

        </div>
      </div>
    </footer>
  );
}
