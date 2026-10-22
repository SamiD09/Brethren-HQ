import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, User as UserIcon, ArrowRight, Loader2 } from 'lucide-react';
import api from '../services/api';

function ProfileSkeleton() {
  return (
    <div className="glass rounded-2xl p-6 animate-pulse">
      <div className="mb-4 flex justify-center">
        <div className="w-24 h-24 rounded-full bg-white/5" />
      </div>
      <div className="text-center space-y-2 mb-4">
        <div className="h-5 w-32 bg-white/5 rounded mx-auto" />
        <div className="h-3 w-20 bg-white/5 rounded mx-auto" />
      </div>
      <div className="space-y-1 mb-4">
        <div className="h-3 w-full bg-white/5 rounded" />
        <div className="h-3 w-2/3 bg-white/5 rounded mx-auto" />
      </div>
      <div className="pt-4 border-t border-white/5">
        <div className="h-4 w-24 bg-white/5 rounded mx-auto" />
      </div>
    </div>
  );
}

export default function BrothersPage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const searchTimerRef = useRef(null);

  const fetchPage = useCallback(async (pageNum, replace = false) => {
    if (replace) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    try {
      setError('');
      const params = new URLSearchParams({ page: pageNum });
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      const res = await api.get(`/profiles/?${params.toString()}`);
      const data = res.data.results || [];
      if (replace) {
        setProfiles(data);
      } else {
        setProfiles(prev => [...prev, ...data]);
      }
      setPage(pageNum);
      setHasNext(!!res.data.next);
    } catch {
      setError('Failed to load brothers');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  useEffect(() => {
    return () => clearTimeout(searchTimerRef.current);
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value);
    }, 350);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setDebouncedSearch(''); // useEffect will trigger fetchPage
  };

  if (loading) {
    return (
      <div className="py-24 md:py-32 max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="mb-16">
          <div className="h-6 w-40 bg-white/5 rounded-full mb-6" />
          <div className="h-10 w-80 bg-white/5 rounded mb-4" />
          <div className="h-5 w-96 bg-white/5 rounded" />
        </div>
        <div className="mb-12">
          <div className="h-14 w-full bg-white/5 rounded-2xl" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => <ProfileSkeleton key={n} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="py-24 md:py-32 max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
      {/* Header */}
      <div className="mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6">
          <UserIcon className="w-3.5 h-3.5" />
          The Brotherhood
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-4">
          Meet the <span className="gradient-text">Brothers</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl">
          Get to know the brilliant minds and hearts in our community. Click on any brother to see their full profile and projects.
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-12">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, username, or role..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full bg-surface-800/50 border border-white/5 rounded-2xl pl-14 pr-12 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500/50 transition-colors"
          />
          {searchTerm && (
            <button onClick={clearSearch} aria-label="Clear search" className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl mb-6">
          {error}
        </div>
      )}

      {profiles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 text-lg">
            {searchTerm ? 'No brothers match your search.' : 'No brothers found yet.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {profiles.map((profile) => (
              <Link
                key={profile.id}
                to={`/profile/${profile.slug}`}
                className="group glass rounded-2xl p-6 transition-all duration-300 hover:bg-white/5 hover:border-brand-500/20 cursor-pointer card-hover"
              >
                {/* Avatar */}
                <div className="mb-4 flex justify-center">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 p-1">
                    <div className="w-full h-full rounded-full bg-surface-900 flex items-center justify-center overflow-hidden">
                      {profile.avatar ? (
                        <img
                          src={profile.avatar}
                          alt={profile.user.username}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserIcon className="w-8 h-8 text-slate-500" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="text-center mb-4">
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
                    {profile.display_name || profile.user.first_name || profile.user.username}
                    {!profile.display_name && profile.user.last_name && ` ${profile.user.last_name}`}
                  </h3>
                  <p className="text-sm text-brand-400 mb-3">@{profile.user.username}</p>
                </div>

                {/* Bio Preview */}
                {profile.bio && (
                  <p className="text-slate-400 text-sm line-clamp-2 mb-4 text-center">
                    {profile.bio}
                  </p>
                )}

                {/* View Profile Button */}
                <div className="flex items-center justify-center gap-2 text-brand-400 group-hover:text-brand-300 transition-colors pt-4 border-t border-white/5">
                  <span className="text-sm font-medium">View Profile</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

          {/* Load More */}
          {hasNext && (
            <div className="mt-12 text-center">
              <button
                onClick={() => fetchPage(page + 1, false)}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingMore ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</>
                ) : (
                  'Load More'
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Stats */}
      <div className="mt-16 pt-12 border-t border-white/5">
        <div className="text-center">
          <p className="text-slate-400">
            Showing <span className="text-white font-semibold">{profiles.length}</span> brother{profiles.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
