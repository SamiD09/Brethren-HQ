import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { User as UserIcon, Calendar, ExternalLink, ArrowLeft, Briefcase, MapPin, Mail, Share2 } from 'lucide-react';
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
            <ArrowLeft className="w-5 h-5 text-slate-400 cursor-pointer hover:text-white" onClick={() => window.history.back()} />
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
      <div className="glass rounded-3xl p-5 md:p-10 relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px]" />

        {/* Share button */}
        <button
          onClick={() => {
            const url = window.location.href;
            if (navigator.share) {
              navigator.share({ title: `${displayName} (@${profile.user.username})`, url }).catch(() => {});
            } else {
              navigator.clipboard.writeText(url).then(() => {
                const btn = document.activeElement;
                if (btn) {
                  const orig = btn.textContent;
                  btn.textContent = 'Copied!';
                  setTimeout(() => { btn.textContent = orig; }, 2000);
                }
              }).catch(() => {});
            }
          }}
          className="absolute top-5 right-5 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-800/60 border border-white/5 text-slate-400 hover:text-brand-400 hover:border-brand-500/30 hover:bg-brand-500/10 transition-all text-xs"
          title="Share profile"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share
        </button>

        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
          {/* Avatar */}
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 p-1 shrink-0">
            <div className="w-full h-full rounded-full bg-surface-900 flex items-center justify-center overflow-hidden">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.user.username} loading="lazy" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-9 h-9 text-slate-500" />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="font-[family-name:var(--font-display)] text-xl md:text-3xl font-bold text-white mb-1">
              {displayName}
            </h1>
            <p className="text-sm md:text-base text-brand-400 mb-1">@{profile.user.username}</p>

            {profile.role && (
              <div className="flex items-center justify-center md:justify-start gap-1.5 text-slate-300 mb-4">
                <Briefcase className="w-4 h-4 text-slate-500" />
                <span className="text-xs md:text-sm">{profile.role}</span>
              </div>
            )}

            {profile.bio && (
              <p className="text-slate-300 leading-relaxed text-sm mb-4 max-w-2xl">{profile.bio}</p>
            )}

            {profile.skills && (
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1 mb-4">
                {profile.skills.split(',').map((skill, i) => (
                  <span key={i} className="px-2.5 py-0.5 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs">
                    {skill.trim()}
                  </span>
                ))}
              </div>
            )}

            {/* Social Links */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 md:gap-4">
              <div className="flex items-center gap-1.5 text-sm text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
              <SocialLink url={profile.github_url} label="GitHub" />
              <SocialLink url={profile.portfolio_url} label="Portfolio" />
              <SocialLink url={profile.twitter_url} label="Twitter" />
              <SocialLink url={profile.linkedin_url} label="LinkedIn" />
              {profile.location && profile.location_public && (
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="w-3 h-3" />
                  {profile.location}
                </span>
              )}
              {profile.contact_email && profile.contact_email_public && (
                <a
                  href={`mailto:${profile.contact_email}`}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-brand-400 transition-colors"
                >
                  <Mail className="w-3 h-3" />
                  {profile.contact_email}
                </a>
              )}
              {profile.whatsapp_number && profile.whatsapp_public && (
                <a
                  href={`https://wa.me/${profile.whatsapp_number.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-green-400 transition-colors"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  WhatsApp
                </a>
              )}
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
