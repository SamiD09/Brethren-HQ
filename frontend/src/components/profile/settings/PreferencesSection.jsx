export default function PreferencesSection({ form, handleChange }) {
  return (
    <section>
      <h3 className="text-lg font-bold text-white mb-4">Preferences</h3>
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-300">Theme</span>
          <select name="theme" value={form.theme} onChange={handleChange}
            className="bg-surface-800/50 border border-white/5 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-brand-500/50">
            <option value="light">Light Mode</option>
            <option value="dark">Dark Mode</option>
          </select>
        </div>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm text-slate-300">Notifications</span>
          <input type="checkbox" name="notifications_enabled" checked={form.notifications_enabled} onChange={handleChange}
            className="w-4 h-4 rounded border-white/10 bg-surface-800 text-brand-600 focus:ring-brand-500" />
        </label>
      </div>
    </section>
  );
}
