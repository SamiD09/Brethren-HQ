import { useState } from 'react';
import api from '../../../services/api';

export default function CreatePasswordForm() {
  const [form, setForm] = useState({ password1: '', password2: '' });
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
      const res = await api.post('/auth/password/set/', form);
      setSuccess(res.data.detail || 'Password created successfully!');
      setForm({ password1: '', password2: '' });
      // Update tokens since they changed
      if (res.data.access) {
        localStorage.setItem('access_token', res.data.access);
        localStorage.setItem('refresh_token', res.data.refresh);
        api.defaults.headers['Authorization'] = `Bearer ${res.data.access}`;
      }
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msgs = Object.values(data).flat().join(' ');
        setError(msgs || 'Failed to create password');
      } else {
        setError('Failed to create password');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl">{error}</div>}
      {success && <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs p-3 rounded-xl">{success}</div>}
      <input type="password" name="password1" value={form.password1} onChange={handleChange} required placeholder="New password"
        className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
      <input type="password" name="password2" value={form.password2} onChange={handleChange} required placeholder="Confirm new password"
        className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
      <button type="submit" disabled={saving}
        className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50">
        {saving ? 'Creating...' : 'Create Password'}
      </button>
    </form>
  );
}
