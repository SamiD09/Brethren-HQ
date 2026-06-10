import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { User as UserIcon, Calendar, ExternalLink, ArrowLeft, Briefcase, GitBranch, CheckCircle2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import TabNavigation from '../components/profile/TabNavigation';
import ProjectsTab from '../components/profile/ProjectsTab';
import GitHubTab from '../components/profile/GitHubTab';
import FigmaTab from '../components/profile/FigmaTab';
import SettingsTab from '../components/profile/SettingsTab';

function SocialLink({ url, label }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-brand-400 transition-colors"
    >
      <ExternalLink className="w-3.5 h-3.5" />
      {label}
    </a>
  );
}

export default function ProfilePage() {
  const { username } = useParams();
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('projects');

  const isOwner = user && profile && user.username === profile.user.username;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!username) {
          setError('No username provided');
          setLoading(false);
          return;
        }
        const res = await api.get(`/profiles/${username}/`);
        if (!res.data) {
          setError('Profile data is empty');
        } else {
          setProfile(res.data);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setError(`Profile not found for user "${username}".`);
        } else if (err.response?.status === 401) {
          setError('You must be logged in to view profiles');
        } else {
          setError(`Failed to load profile: ${err.response?.data?.detail || err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [username, user]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-slate-400">
        Loading profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-24 md:py-32 max-w-4xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="glass rounded-3xl p-8 md:p-12">
          <div className="flex items-center gap-4 mb-6">
            <ArrowLeft className="w-5 h-5 text-slate-400 cursor-pointer hover:text-white" />
            <h2 className="text-2xl font-bold text-white">Profile Not Found</h2>
          </div>
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-xl">
            <p className="mb-4">{error}</p>
            <div className="text-sm text-red-300">
              <p className="mb-2">Debugging info:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Username/Slug requested: <span className="text-red-400 font-mono">{username}</span></li>
                <li>Check that this user has a profile created</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-red-400">
        No profile data received
      </div>
    );
  }

  const displayName = profile.display_name || profile.user.first_name || profile.user.username;

  return (
    <div className="py-24 md:py-32 max-w-6xl mx-auto px-6 sm:px-8 lg:px-16">
      {/* Profile Header */}
      <div className="glass rounded-3xl p-8 md:p-12 relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px]" />

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
          {/* Avatar */}
          <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 p-1 shrink-0">
            <div className="w-full h-full rounded-full bg-surface-900 flex items-center justify-center overflow-hidden">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.user.username} loading="lazy" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-12 h-12 text-slate-500" />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl font-bold text-white mb-1">
              {displayName}
            </h1>
            <p className="text-lg text-brand-400 mb-1">@{profile.user.username}</p>

            {profile.role && (
              <div className="flex items-center justify-center md:justify-start gap-1.5 text-slate-300 mb-4">
                <Briefcase className="w-4 h-4 text-slate-500" />
                <span className="text-sm">{profile.role}</span>
              </div>
            )}

            {profile.bio && (
              <p className="text-slate-300 leading-relaxed mb-6 max-w-2xl">{profile.bio}</p>
            )}

            {profile.skills && (
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 mb-6">
                {profile.skills.split(',').map((skill, i) => (
                  <span key={i} className="px-2.5 py-0.5 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs">
                    {skill.trim()}
                  </span>
                ))}
              </div>
            )}

            {/* Social Links */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <div className="flex items-center gap-1.5 text-sm text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
              {profile.github_connected && (
                <span className="flex items-center gap-1.5 text-xs text-green-400 bg-green-500/10 px-2.5 py-1 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  GitHub synced
                  {profile.github_username && ` @${profile.github_username}`}
                </span>
              )}
              <SocialLink url={profile.github_url} label="GitHub" />
              <SocialLink url={profile.portfolio_url} label="Portfolio" />
              <SocialLink url={profile.twitter_url} label="Twitter" />
              <SocialLink url={profile.linkedin_url} label="LinkedIn" />
            </div>
          </div>
        </div>
      </div>

      {/* Owner-only tabs */}
      {isOwner ? (
        <>
          <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
          <div>
            {activeTab === 'projects' && (
              <ProjectsTab profileUsername={profile.user.username} isOwner={true} />
            )}
            {activeTab === 'github' && <GitHubTab />}
            {activeTab === 'figma' && <FigmaTab />}
            {activeTab === 'settings' && <SettingsTab />}
          </div>
        </>
      ) : (
        /* Visitor view - show projects if public */
        profile.show_projects && (
          <ProjectsTab profileUsername={profile.user.username} isOwner={false} />
        )
      )}
    </div>
  );
}
