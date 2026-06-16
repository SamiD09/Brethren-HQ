import { useState } from 'react';
import api from '../../../services/api';

export default function EmailChangeForm() {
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
        className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
      <button type="submit" disabled={saving}
        className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50">
        {saving ? 'Updating...' : 'Update Email'}
      </button>
    </form>
  );
}
