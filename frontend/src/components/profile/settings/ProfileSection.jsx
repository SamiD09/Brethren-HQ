import AvatarUpload from '../../shared/AvatarUpload';
import SkillsInput from './SkillsInput';

export default function ProfileSection({ form, handleChange, setForm, setError }) {
  return (
    <section>
      <h3 className="text-lg font-bold text-white mb-4">Profile</h3>
      <div className="glass rounded-2xl p-6 space-y-4">
        <AvatarUpload
          currentUrl={form.avatar}
          onUpload={(url) => setForm((prev) => ({ ...prev, avatar: url }))}
          onError={(msg) => setError(msg)}
        />
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Avatar URL <span className="text-slate-500 font-normal">(optional)</span></label>
          <input type="url" name="avatar" value={form.avatar} onChange={handleChange} placeholder="https://example.com/avatar.jpg"
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Display Name</label>
          <input type="text" name="display_name" value={form.display_name} onChange={handleChange} placeholder="Optional display name"
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Role / Title</label>
          <input type="text" name="role" value={form.role} onChange={handleChange} placeholder="e.g. Full Stack Developer"
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Skills</label>
          <SkillsInput value={form.skills} onChange={(val) => setForm((prev) => ({ ...prev, skills: val }))} />
          <p className="text-xs text-slate-500 mt-1">Type a skill and press comma or Enter to add</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Bio</label>
          <textarea name="bio" value={form.bio} onChange={handleChange} maxLength={500} rows={3} placeholder="Tell the Brotherhood about yourself..."
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm resize-none" />
          <p className="text-xs text-slate-500 mt-1">{form.bio.length}/500</p>
        </div>
      </div>
    </section>
  );
}
