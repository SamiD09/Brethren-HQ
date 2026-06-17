export default function SocialLinksSection({ form, handleChange }) {
  return (
    <section>
      <h3 className="text-lg font-bold text-white mb-4">Social Links</h3>
      <div className="glass rounded-2xl p-6 space-y-4">
        {[
          { label: 'GitHub', name: 'github', placeholder: 'https://github.com/username' },
          { label: 'Portfolio', name: 'portfolio', placeholder: 'https://myportfolio.com' },
          { label: 'Twitter/X', name: 'twitter', placeholder: 'https://twitter.com/username' },
          { label: 'LinkedIn', name: 'linkedin', placeholder: 'https://linkedin.com/in/username' },
        ].map((social) => (
          <div key={social.name} className="flex items-start gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-400 mb-1">{social.label}</label>
              <input type="url" name={`${social.name}_url`} value={form[`${social.name}_url`]} onChange={handleChange} placeholder={social.placeholder}
                className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
            </div>
            <label className="flex items-center gap-2 mt-6 shrink-0 cursor-pointer">
              <input type="checkbox" name={`${social.name}_public`} checked={form[`${social.name}_public`]} onChange={handleChange}
                className="w-4 h-4 rounded border-white/10 bg-surface-800 text-brand-600 focus:ring-brand-500" />
              <span className="text-xs text-slate-400">Public</span>
            </label>
          </div>
        ))}

        <div className="h-px bg-white/5 my-2" />
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Contact & Location</p>

        <div className="flex items-start gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-400 mb-1">WhatsApp Number</label>
            <input type="tel" name="whatsapp_number" value={form.whatsapp_number} onChange={handleChange} placeholder="+2348012345678"
              className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
            <p className="text-xs text-slate-600 mt-0.5">Include country code (e.g. +234...)</p>
          </div>
          <label className="flex items-center gap-2 mt-6 shrink-0 cursor-pointer">
            <input type="checkbox" name="whatsapp_public" checked={form.whatsapp_public} onChange={handleChange}
              className="w-4 h-4 rounded border-white/10 bg-surface-800 text-brand-600 focus:ring-brand-500" />
            <span className="text-xs text-slate-400">Public</span>
          </label>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-400 mb-1">Contact Email</label>
            <input type="email" name="contact_email" value={form.contact_email} onChange={handleChange} placeholder="hello@yourdomain.com"
              className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
            <p className="text-xs text-slate-600 mt-0.5">Shown on profile (not your login email)</p>
          </div>
          <label className="flex items-center gap-2 mt-6 shrink-0 cursor-pointer">
            <input type="checkbox" name="contact_email_public" checked={form.contact_email_public} onChange={handleChange}
              className="w-4 h-4 rounded border-white/10 bg-surface-800 text-brand-600 focus:ring-brand-500" />
            <span className="text-xs text-slate-400">Public</span>
          </label>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-400 mb-1">Location</label>
            <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="Lagos, Nigeria"
              className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
          </div>
          <label className="flex items-center gap-2 mt-6 shrink-0 cursor-pointer">
            <input type="checkbox" name="location_public" checked={form.location_public} onChange={handleChange}
              className="w-4 h-4 rounded border-white/10 bg-surface-800 text-brand-600 focus:ring-brand-500" />
            <span className="text-xs text-slate-400">Public</span>
          </label>
        </div>
      </div>
    </section>
  );
}
