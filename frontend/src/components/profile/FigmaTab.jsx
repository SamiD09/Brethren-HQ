export default function FigmaTab() {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
        <svg viewBox="0 0 38 57" fill="none" className="w-6 h-8">
          <path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z" fill="#1ABCFE"/>
          <path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z" fill="#0ACF83"/>
          <path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z" fill="#FF7262"/>
          <path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z" fill="#F24E1E"/>
          <path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z" fill="#A259FF"/>
        </svg>
      </div>
      <h3 className="text-xl font-bold text-white mb-2">Figma Integration</h3>
      <p className="text-slate-400 max-w-md mx-auto">
        Connect your Figma account to showcase your design work and share prototypes with the Brotherhood.
      </p>
      <div className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500/10 text-brand-400 text-sm font-semibold border border-brand-500/20 cursor-pointer hover:bg-brand-500/20 transition-all">
        <svg viewBox="0 0 38 57" fill="none" className="w-3.5 h-5">
          <path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z" fill="#1ABCFE"/>
          <path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z" fill="#0ACF83"/>
          <path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z" fill="#FF7262"/>
          <path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z" fill="#F24E1E"/>
          <path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z" fill="#A259FF"/>
        </svg>
        Connect Figma
      </div>
    </div>
  );
}
