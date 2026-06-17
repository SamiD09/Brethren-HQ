export default function ProjectTypeSelect({ value, onChange, options, label, customType, onCustomTypeChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">
        {label || 'Project Type'} <span className="text-red-400">*</span>
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer transition-all ${
              value === opt.value
                ? 'border-brand-500/40 bg-brand-500/10 text-brand-400'
                : 'border-white/5 bg-surface-900 text-slate-400 hover:border-white/10'
            }`}
          >
            <input
              type="radio"
              name="project_type"
              value={opt.value}
              checked={value === opt.value}
              onChange={onChange}
              className="sr-only"
            />
            {opt.label}
          </label>
        ))}
      </div>
      <div className="mt-2">
        <input
          type="text"
          value={customType}
          onChange={(e) => onCustomTypeChange(e.target.value)}
          placeholder="Or type a custom type (e.g. Chrome Extension, Game, Plugin)"
          maxLength={30}
          className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm placeholder-slate-600"
        />
      </div>
    </div>
  );
}
