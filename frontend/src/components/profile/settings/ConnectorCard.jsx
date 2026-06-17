export default function ConnectorCard({ name, connected, desc, icon, onConnect, onDisconnect }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-surface-800/40 border border-white/5">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          connected
            ? 'bg-green-500/15 text-green-400 border border-green-500/20'
            : 'bg-surface-700 text-slate-400 border border-white/5'
        }`}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-white">{name}</p>
          <p className="text-xs text-slate-500">{desc}</p>
        </div>
      </div>
      {connected ? (
        <button type="button" onClick={onDisconnect}
          className="text-xs font-semibold px-3 py-1 rounded-full bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors">
          Connected
        </button>
      ) : onConnect ? (
        <button type="button" onClick={onConnect}
          className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 cursor-pointer hover:bg-brand-500/20 transition-colors">
          Connect
        </button>
      ) : (
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-surface-700 text-slate-500 cursor-not-allowed">
          Connect
        </span>
      )}
    </div>
  );
}
