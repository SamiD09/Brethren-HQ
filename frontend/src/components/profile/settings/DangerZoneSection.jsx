import { Skull } from 'lucide-react';

export default function DangerZoneSection({ onLogoutAll, onDeleteAccount }) {
  return (
    <section>
      <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
        <Skull className="w-4 h-4" /> Danger Zone
      </h3>
      <div className="glass rounded-2xl p-6 space-y-3 border border-red-500/20">
        <button type="button" onClick={onLogoutAll}
          className="px-4 py-2 bg-surface-800 text-slate-300 text-sm font-medium rounded-xl hover:bg-surface-700 transition-all">
          Logout All Devices
        </button>
        <button type="button" onClick={onDeleteAccount}
          className="px-4 py-2 bg-red-500/10 text-red-400 text-sm font-medium rounded-xl hover:bg-red-500/20 transition-all">
          Delete Account
        </button>
      </div>
    </section>
  );
}
