import { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Save, AlertTriangle, X, User, Link2, Shield, Settings, Skull, Plug, Key } from 'lucide-react';
import api from '../../services/api';
import { useFormState } from '../../hooks/useFormState';
import { isValidUrl } from '../../utils/validators';
import ConfirmationModal from '../shared/ConfirmationModal';
import AvatarUpload from '../shared/AvatarUpload';

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'social', label: 'Social Links', icon: Link2 },
  { id: 'connectors', label: 'Connectors', icon: Plug },
  { id: 'account', label: 'Account', icon: Key },
  { id: 'privacy', label: 'Privacy', icon: Shield },
  { id: 'preferences', label: 'Preferences', icon: Settings },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
];

function SkillsInput({ value, onChange }) {
  const [input, setInput] = useState('');
  const [tags, setTags] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    setTags(value ? value.split(',').map((s) => s.trim()).filter(Boolean) : []);
  }, [value]);

  const updateTags = (newTags) => {
    setTags(newTags);
    onChange(newTags.join(', '));
  };

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !tags.includes(trimmed)) {
      updateTags([...tags, trimmed]);
    }
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === ',' || e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
    if (e.key === 'Backspace' && !input && tags.length > 0) {
      updateTags(tags.slice(0, -1));
    }
  };

  const removeTag = (index) => {
    updateTags(tags.filter((_, i) => i !== index));
  };

  return (
    <div
      className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-3 py-2 focus-within:border-brand-500/50 transition-colors cursor-text min-h-[42px] flex flex-wrap items-center gap-1.5"
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((tag, i) => (
        <span key={i} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-brand-500/15 border border-brand-500/25 text-brand-300 text-sm">
          {tag}
          <button type="button" onClick={() => removeTag(i)} className="hover:text-brand-100 transition-colors">
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => { if (input.trim()) addTag(); }}
        className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder-slate-500 min-w-[80px] py-0.5"
        placeholder={tags.length === 0 ? 'e.g. React, Django, Design' : 'Add a skill...'}
      />
    </div>
  );
}

function ConnectorCard({ name, connected, desc, icon, onConnect, onDisconnect }) {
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

function PasswordChangeForm() {
  const [form, setForm] = useState({ old_password: '', new_password1: '', new_password2: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/auth/password/change/', form);
      setSuccess('Password changed successfully!');
      setForm({ old_password: '', new_password1: '', new_password2: '' });
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msgs = Object.values(data).flat().join(' ');
        setError(msgs || 'Failed to change password');
      } else {
        setError('Failed to change password');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl">{error}</div>}
      {success && <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs p-3 rounded-xl">{success}</div>}
      <input type="password" name="old_password" value={form.old_password} onChange={handleChange} required placeholder="Current password"
        className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500/50 transition-colors placeholder-slate-500" />
      <input type="password" name="new_password1" value={form.new_password1} onChange={handleChange} required placeholder="New password"
        className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500/50 transition-colors placeholder-slate-500" />
      <input type="password" name="new_password2" value={form.new_password2} onChange={handleChange} required placeholder="Confirm new password"
        className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500/50 transition-colors placeholder-slate-500" />
      <button type="submit" disabled={saving}
        className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50">
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}

function EmailChangeForm() {
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await api.patch('/auth/user/', { email });
      setSuccess('Email updated successfully!');
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msgs = Object.values(data).flat().join(' ');
        setError(msgs || 'Failed to update email');
      } else {
        setError('Failed to update email');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl">{error}</div>}
      {success && <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs p-3 rounded-xl">{success}</div>}
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="New email address"
        className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500/50 transition-colors placeholder-slate-500" />
      <button type="submit" disabled={saving}
        className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50">
        {saving ? 'Updating...' : 'Update Email'}
      </button>
    </form>
  );
}

function NameChangeForm() {
  const { user } = useContext(AuthContext);
  const [nameForm, setNameForm] = useState({ first_name: '', last_name: '', username: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setNameForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        username: user.username || '',
      });
    }
  }, [user]);

  const handleNameChange = (e) => {
    setNameForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    if (!nameForm.username.trim()) {
      setError('Username is required');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await api.patch('/auth/user/', {
        first_name: nameForm.first_name,
        last_name: nameForm.last_name,
        username: nameForm.username,
      });
      setSuccess('Updated successfully!');
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(' ') : 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleNameSubmit} className="space-y-3">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl">{error}</div>
      )}
      {success && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs p-3 rounded-xl">{success}</div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">First Name</label>
          <input type="text" name="first_name" value={nameForm.first_name} onChange={handleNameChange} placeholder="First"
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500/50 transition-colors placeholder-slate-500" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Last Name</label>
          <input type="text" name="last_name" value={nameForm.last_name} onChange={handleNameChange} placeholder="Last"
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500/50 transition-colors placeholder-slate-500" />
        </div>
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1">Username <span className="text-slate-600">(changes your /profile/... URL)</span></label>
        <input type="text" name="username" value={nameForm.username} onChange={handleNameChange} required placeholder="username"
          className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500/50 transition-colors placeholder-slate-500" />
      </div>
      <button type="submit" disabled={saving}
        className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50">
        {saving ? 'Saving...' : 'Save Name & Username'}
      </button>
    </form>
  );
}

export default function SettingsTab() {
  const { profile, updateProfile, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUser, setGithubUser] = useState('');
  const [figmaConnected, setFigmaConnected] = useState(false);
  const [figmaUser, setFigmaUser] = useState('');
  const [showLogoutAllConfirm, setShowLogoutAllConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showGitHubDisconnectConfirm, setShowGitHubDisconnectConfirm] = useState(false);
  const [showFigmaDisconnectConfirm, setShowFigmaDisconnectConfirm] = useState(false);

  useEffect(() => {
    api.get('/github/status/')
      .then((res) => {
        if (res.data.connected) {
          setGithubConnected(true);
          setGithubUser(res.data.github_username || '');
        }
      })
      .catch(() => {});
    api.get('/figma/status/')
      .then((res) => {
        if (res.data.connected) {
          setFigmaConnected(true);
          setFigmaUser(res.data.figma_handle || res.data.figma_email || '');
        }
      })
      .catch(() => {});
  }, []);
  const { form, setForm, handleChange, errors, validate } = useFormState({
    display_name: '', role: '', skills: '', bio: '', avatar: '',
    github_url: '', github_public: true,
    portfolio_url: '', portfolio_public: true,
    twitter_url: '', twitter_public: true,
    linkedin_url: '', linkedin_public: true,
    whatsapp_number: '', whatsapp_public: false,
    contact_email: '', contact_email_public: true,
    location: '', location_public: true,
    is_public: true, show_projects: true,
    theme: 'light', notifications_enabled: true,
  });

  useEffect(() => {
    if (profile) {
      setForm({
        display_name: profile.display_name || '',
        role: profile.role || '',
        skills: profile.skills || '',
        bio: profile.bio || '',
        avatar: profile.avatar || '',
        github_url: profile.github_url || '',
        github_public: profile.github_public ?? true,
        portfolio_url: profile.portfolio_url || '',
        portfolio_public: profile.portfolio_public ?? true,
        twitter_url: profile.twitter_url || '',
        twitter_public: profile.twitter_public ?? true,
        linkedin_url: profile.linkedin_url || '',
        linkedin_public: profile.linkedin_public ?? true,
        whatsapp_number: profile.whatsapp_number || '',
        whatsapp_public: profile.whatsapp_public ?? false,
        contact_email: profile.contact_email || '',
        contact_email_public: profile.contact_email_public ?? true,
        location: profile.location || '',
        location_public: profile.location_public ?? true,
        is_public: profile.is_public ?? true,
        show_projects: profile.show_projects ?? true,
        theme: profile.theme || 'light',
        notifications_enabled: profile.notifications_enabled ?? true,
      });
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate({
      github_url: isValidUrl('Invalid GitHub URL'),
      portfolio_url: isValidUrl('Invalid portfolio URL'),
      twitter_url: isValidUrl('Invalid Twitter URL'),
      linkedin_url: isValidUrl('Invalid LinkedIn URL'),
    })) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateProfile(form);
      setSuccess('Settings saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutAll = async () => {
    setShowLogoutAllConfirm(true);
  };

  const confirmLogoutAll = async () => {
    setShowLogoutAllConfirm(false);
    await logout();
    navigate('/login');
  };

  const handleDeleteAccount = async () => {
    setShowDeleteConfirm(true);
  };

  const handleGitHubConnect = async () => {
    try {
      const res = await api.post('/github/connect/');
      window.location.href = res.data.url;
    } catch (err) {
      setError('Failed to connect GitHub');
      console.error('GitHub connect error:', err);
    }
  };

  const handleFigmaConnect = async () => {
    try {
      const res = await api.post('/figma/connect/');
      window.location.href = res.data.url;
    } catch (err) {
      setError('Failed to connect Figma');
      console.error('Figma connect error:', err);
    }
  };

  const confirmGitHubDisconnect = async () => {
    try {
      await api.post('/github/disconnect/');
      setGithubConnected(false);
      setGithubUser('');
    } catch {}
    setShowGitHubDisconnectConfirm(false);
  };

  const confirmFigmaDisconnect = async () => {
    try {
      await api.post('/figma/disconnect/');
      setFigmaConnected(false);
      setFigmaUser('');
    } catch {}
    setShowFigmaDisconnectConfirm(false);
  };

  const confirmDeleteAccount = () => {
    setShowDeleteConfirm(false);
    alert('Account deletion coming soon.');
  };

  return (
    <div>
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl mb-6">{error}</div>
      )}
      {success && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm p-4 rounded-xl mb-6">{success}</div>
      )}

      <div className="flex gap-6 flex-col md:flex-row">
        {/* Vertical Tab Navigation */}
        <div className="flex md:flex-col gap-1 md:w-44 shrink-0">
          {/* Mobile: horizontal row of icons */}
          <div className="md:hidden">
            <div className="flex gap-1 overflow-x-auto pb-1 px-1 bg-surface-800/30 rounded-xl no-scrollbar">
              {sections.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.id;
                const shortLabel = {
                  profile: 'Profile',
                  social: 'Social',
                  connectors: 'Apps',
                  account: 'Account',
                  privacy: 'Privacy',
                  preferences: 'Prefs',
                  danger: 'Danger',
                }[sec.id] || sec.label;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-lg transition-all shrink-0 min-w-[50px] ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-500 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[9px] font-medium leading-tight">{shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {/* Desktop: vertical labeled tabs */}
          <div className="hidden md:flex flex-col gap-1">
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all text-left border ${
                    isActive
                      ? 'bg-brand-600/20 text-brand-400 border-brand-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {sec.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {/* Profile Section */}
          {activeSection === 'profile' && (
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
          )}

          {/* Social Links Section */}
          {activeSection === 'social' && (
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
          )}

          {/* Connectors Section */}
          {activeSection === 'connectors' && (
            <section>
              <h3 className="text-lg font-bold text-white mb-4">Connected Apps</h3>
              <div className="glass rounded-2xl p-6">
                <p className="text-sm text-slate-400 mb-6">Connect your account to sync data and enable integrations.</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <ConnectorCard
                    name="GitHub"
                    connected={githubConnected}
                    desc={githubConnected ? `@${githubUser}` : 'Sync repos and auto-import projects'}
                    icon={<svg viewBox="0 0 16 16" fill="currentColor" className="w-5 h-5"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>}
                    onConnect={async () => {
                      try {
                        const res = await api.post('/github/connect/', { next: `${window.location.origin}/brothers` });
                        window.location.href = res.data.url;
                      } catch {}
                    }}
                    onDisconnect={() => setShowGitHubDisconnectConfirm(true)}
                  />
                  <ConnectorCard
                    name="Figma"
                    connected={figmaConnected}
                    desc={figmaConnected ? figmaUser : 'Showcase your design work'}
                    icon={<svg viewBox="0 0 38 57" fill="currentColor" className="w-4 h-5"><path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z"/><path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z"/><path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z"/><path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z"/><path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z"/></svg>}
                    onConnect={handleFigmaConnect}
                    onDisconnect={() => setShowFigmaDisconnectConfirm(true)}
                  />
                  <ConnectorCard name="Google" connected={false} desc="Sign in and sync calendar"
                    icon={<svg viewBox="0 0 24 24" className="w-5 h-5"><path fill="#EA4335" d="M5.27 9.76A7.08 7.08 0 0112 4.92c1.8 0 3.44.62 4.73 1.83l3.52-3.52C17.86 1.11 15.12 0 12 0 7.36 0 3.33 2.56 1.46 6.26l3.81 3.5z"/><path fill="#4285F4" d="M23.5 12.25c0-.82-.07-1.42-.22-2.04H12v3.85h6.6c-.27 1.67-1.06 3.08-2.25 4.03l3.58 2.77c2.08-1.92 3.57-4.75 3.57-8.6z"/><path fill="#34A853" d="M7.27 14.25c-.35-1.02-.54-2.1-.54-3.25s.2-2.23.54-3.25l-3.8-3.5C1.86 6.06 1 8.94 1 12s.86 5.94 2.46 8.25l3.81-3z"/><path fill="#FBBC05" d="M12 23c3.13 0 5.76-1.04 7.68-2.83l-3.57-2.77c-1.04.7-2.38 1.12-4.11 1.12-3.16 0-5.84-2.13-6.8-5.02L1.46 17.7C3.33 21.44 7.36 24 12 24z"/></svg>}
                  />
                  <ConnectorCard name="Apple" connected={false} desc="Sign in with Apple ID"
                    icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Account Section */}
          {activeSection === 'account' && (
            <section>
              <h3 className="text-lg font-bold text-white mb-4">Account</h3>
              <div className="space-y-4">
                {/* Change Name & Username */}
                <div className="glass rounded-2xl p-6">
                  <h4 className="text-sm font-semibold text-white mb-4">Name & Username</h4>
                  <NameChangeForm />
                </div>
                {/* Change Password */}
                <div className="glass rounded-2xl p-6">
                  <h4 className="text-sm font-semibold text-white mb-4">Change Password</h4>
                  <PasswordChangeForm />
                </div>
                {/* Change Email */}
                <div className="glass rounded-2xl p-6">
                  <h4 className="text-sm font-semibold text-white mb-4">Change Email</h4>
                  <EmailChangeForm />
                </div>
              </div>
            </section>
          )}

          {/* Privacy Section */}
          {activeSection === 'privacy' && (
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
          )}

          {/* Preferences Section */}
          {activeSection === 'preferences' && (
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
          )}

          {/* Danger Zone Section */}
          {activeSection === 'danger' && (
            <section>
              <h3 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
                <Skull className="w-4 h-4" /> Danger Zone
              </h3>
              <div className="glass rounded-2xl p-6 space-y-3 border border-red-500/20">
                <button type="button" onClick={handleLogoutAll}
                  className="px-4 py-2 bg-surface-800 text-slate-300 text-sm font-medium rounded-xl hover:bg-surface-700 transition-all">
                  Logout All Devices
                </button>
                <button type="button" onClick={handleDeleteAccount}
                  className="px-4 py-2 bg-red-500/10 text-red-400 text-sm font-medium rounded-xl hover:bg-red-500/20 transition-all">
                  Delete Account
                </button>
              </div>
            </section>
          )}

          {/* Save Button - always visible (not shown on Account section) */}
          {activeSection !== 'account' && (
            <div className="mt-6">
              <button type="button" onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={showGitHubDisconnectConfirm}
        title="Disconnect GitHub"
        message="Are you sure you want to disconnect your GitHub account?"
        confirmText="Disconnect"
        isDangerous={true}
        onConfirm={confirmGitHubDisconnect}
        onCancel={() => setShowGitHubDisconnectConfirm(false)}
      />

      <ConfirmationModal
        isOpen={showFigmaDisconnectConfirm}
        title="Disconnect Figma"
        message="Are you sure you want to disconnect your Figma account?"
        confirmText="Disconnect"
        isDangerous={true}
        onConfirm={confirmFigmaDisconnect}
        onCancel={() => setShowFigmaDisconnectConfirm(false)}
      />

      <ConfirmationModal
        isOpen={showLogoutAllConfirm}
        title="Logout All Devices"
        message="Are you sure? You will be logged out of all active sessions."
        confirmText="Logout"
        isDangerous={true}
        onConfirm={confirmLogoutAll}
        onCancel={() => setShowLogoutAllConfirm(false)}
      />

      <ConfirmationModal
        isOpen={showDeleteConfirm}
        title="Delete Account"
        message="This action is irreversible. Are you sure you want to delete your account?"
        confirmText="Delete"
        isDangerous={true}
        onConfirm={confirmDeleteAccount}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}