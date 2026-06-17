export default function PrivacySection({ form, handleChange }) {
  return (
    <section>
      <h3 className="text-lg font-bold text-white mb-4">Privacy</h3>
      <div className="glass rounded-2xl p-6 space-y-4">
        {[
          { name: 'is_public', label: 'Make profile public', desc: 'Visitors can see your profile header and public social links' },
          { name: 'show_projects', label: 'Show projects publicly', desc: 'Visitors can see your public projects' },
        ].map((item) => (
          <label key={item.name} className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name={item.name} checked={form[item.name]} onChange={handleChange}
              className="w-4 h-4 rounded border-white/10 bg-surface-800 text-brand-600 focus:ring-brand-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-white">{item.label}</p>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
          </label>
        ))}
      </div>
    </section>
  );
}
