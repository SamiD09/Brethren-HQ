import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import api from '../../../services/api';

export default function NameChangeForm() {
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
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Last Name</label>
          <input type="text" name="last_name" value={nameForm.last_name} onChange={handleNameChange} placeholder="Last"
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
        </div>
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1">Username <span className="text-slate-600">(changes your /profile/... URL)</span></label>
        <input type="text" name="username" value={nameForm.username} onChange={handleNameChange} required placeholder="username"
          className="w-full bg-surface-800/50 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
      </div>
      <button type="submit" disabled={saving}
        className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50">
        {saving ? 'Saving...' : 'Save Name & Username'}
      </button>
    </form>
  );
}
