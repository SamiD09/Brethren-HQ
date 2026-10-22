import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Save, User, Link2, Shield, Settings, AlertTriangle, Plug, Key } from 'lucide-react';
import api from '../../services/api';
import { useFormState } from '../../hooks/useFormState';
import { isValidUrl } from '../../utils/validators';
import ConfirmationModal from '../shared/ConfirmationModal';
import ErrorBanner from '../ui/ErrorBanner';
import SuccessBanner from '../ui/SuccessBanner';
import {
  ProfileSection,
  SocialLinksSection,
  ConnectorsSection,
  AccountSection,
  PrivacySection,
  PreferencesSection,
  DangerZoneSection,
} from './settings';

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'social', label: 'Social Links', icon: Link2 },
  { id: 'connectors', label: 'Connectors', icon: Plug },
  { id: 'account', label: 'Account', icon: Key },
  { id: 'privacy', label: 'Privacy', icon: Shield },
  { id: 'preferences', label: 'Preferences', icon: Settings },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
];

export default function SettingsTab() {
  const { profile, user, updateProfile, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubData, setGithubData] = useState(null);
  const [figmaConnected, setFigmaConnected] = useState(false);
  const [figmaData, setFigmaData] = useState(null);
  const [googleConnected, setGoogleConnected] = useState(false);
  const [googleData, setGoogleData] = useState(null);
  const [showLogoutAllConfirm, setShowLogoutAllConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showGitHubDisconnectConfirm, setShowGitHubDisconnectConfirm] = useState(false);
  const [showFigmaDisconnectConfirm, setShowFigmaDisconnectConfirm] = useState(false);
  const [showGoogleDisconnectConfirm, setShowGoogleDisconnectConfirm] = useState(false);

  useEffect(() => {
    api.get('/github/status/')
      .then((res) => {
        if (res.data.connected) {
          setGithubConnected(true);
          setGithubData({
            avatar: res.data.github_avatar || '',
            username: res.data.github_username || '',
            email: res.data.github_email || '',
          });
        }
      })
      .catch(() => {});
    api.get('/figma/status/')
      .then((res) => {
        if (res.data.connected) {
          setFigmaConnected(true);
          setFigmaData({
            avatar: res.data.figma_avatar || '',
            handle: res.data.figma_handle || '',
            email: res.data.figma_email || '',
          });
        }
      })
      .catch(() => {});
    api.get('/google/status/')
      .then((res) => {
        if (res.data.connected) {
          setGoogleConnected(true);
          setGoogleData({
            picture: res.data.google_picture || '',
            name: res.data.google_name || '',
            email: res.data.google_email || '',
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSectionChange = (sectionId) => {
    setActiveSection(sectionId);
    setError('');
    setSuccess('');
  };

  const { form, setForm, handleChange, validate } = useFormState({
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
  }, [profile, setForm]);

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

  const handleFigmaConnect = async () => {
    try {
      const res = await api.post('/figma/connect/');
      window.location.href = res.data.url;
    } catch {
      setError('Failed to connect Figma');
    }
  };

  const confirmGitHubDisconnect = async () => {
    try {
      await api.post('/github/disconnect/');
      setGithubConnected(false);
      setGithubData(null);
      setSuccess('GitHub disconnected successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to disconnect GitHub');
    }
    setShowGitHubDisconnectConfirm(false);
  };

  const confirmFigmaDisconnect = async () => {
    try {
      await api.post('/figma/disconnect/');
      setFigmaConnected(false);
      setFigmaData(null);
      setSuccess('Figma disconnected successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to disconnect Figma');
    }
    setShowFigmaDisconnectConfirm(false);
  };

  const handleGoogleConnect = async () => {
    try {
      const res = await api.post('/google/connect/', { next: `${window.location.origin}/brothers` });
      window.location.href = res.data.url;
    } catch {
      setError('Failed to connect Google');
    }
  };

  const confirmGoogleDisconnect = async () => {
    try {
      await api.post('/google/disconnect/');
      setGoogleConnected(false);
      setGoogleData(null);
      setSuccess('Google disconnected successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to disconnect Google');
    }
    setShowGoogleDisconnectConfirm(false);
  };

  const confirmDeleteAccount = () => {
    setShowDeleteConfirm(false);
    setSuccess('Account deletion is not yet available. Please contact an admin.');
    setTimeout(() => setSuccess(''), 5000);
  };

  return (
    <div>
      <ErrorBanner message={error} onDismiss={() => setError('')} />
      <SuccessBanner message={success} onDismiss={() => setSuccess('')} />

      <div className="flex gap-6 flex-col md:flex-row mt-6">
        {/* Vertical Tab Navigation */}
        <div className="flex md:flex-col gap-1 md:w-44 shrink-0">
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
                    onClick={() => handleSectionChange(sec.id)}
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
          <div className="hidden md:flex flex-col gap-1">
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSectionChange(sec.id)}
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
          {activeSection === 'profile' && (
            <ProfileSection form={form} handleChange={handleChange} setForm={setForm} setError={setError} />
          )}
          {activeSection === 'social' && (
            <SocialLinksSection form={form} handleChange={handleChange} />
          )}
          {activeSection === 'connectors' && (
            <ConnectorsSection
              githubConnected={githubConnected} githubData={githubData}
              figmaConnected={figmaConnected} figmaData={figmaData}
              googleConnected={googleConnected} googleData={googleData}
              onGitHubConnect={async () => {
                try {
                  const res = await api.post('/github/connect/', { next: `${window.location.origin}/brothers` });
                  window.location.href = res.data.url;
                } catch { setError('Failed to connect GitHub'); }
              }}
              onGitHubDisconnect={() => setShowGitHubDisconnectConfirm(true)}
              onFigmaConnect={handleFigmaConnect}
              onFigmaDisconnect={() => setShowFigmaDisconnectConfirm(true)}
              onGoogleConnect={handleGoogleConnect}
              onGoogleDisconnect={() => setShowGoogleDisconnectConfirm(true)}
            />
          )}
          {activeSection === 'account' && (
            <AccountSection user={user} />
          )}
          {activeSection === 'privacy' && (
            <PrivacySection form={form} handleChange={handleChange} />
          )}
          {activeSection === 'preferences' && (
            <PreferencesSection form={form} handleChange={handleChange} />
          )}
          {activeSection === 'danger' && (
            <DangerZoneSection onLogoutAll={handleLogoutAll} onDeleteAccount={handleDeleteAccount} />
          )}

          {(activeSection === 'profile' || activeSection === 'social' || activeSection === 'privacy' || activeSection === 'preferences') && (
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
        isOpen={showGoogleDisconnectConfirm}
        title="Disconnect Google"
        message="Are you sure you want to disconnect your Google account?"
        confirmText="Disconnect"
        isDangerous={true}
        onConfirm={confirmGoogleDisconnect}
        onCancel={() => setShowGoogleDisconnectConfirm(false)}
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
