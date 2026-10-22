import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, GitBranch, Code2, ArrowRight, Loader2, Search, X } from 'lucide-react';
import api from '../services/api';
import { BADGE_MAP, BADGE_LABEL, TYPE_OPTIONS } from '../utils/badges';
import CardPreview from '../components/shared/CardPreview';

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest' },
  { value: 'created_at', label: 'Oldest' },
  { value: 'title', label: 'A–Z' },
];

function ProjectSkeleton() {
  return (
    <div className="glass rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-video bg-surface-800" />
      <div className="p-6 space-y-3">
        <div className="h-5 w-3/4 bg-white/5 rounded" />
        <div className="h-3 w-1/3 bg-white/5 rounded" />
        <div className="h-3 w-full bg-white/5 rounded" />
        <div className="h-3 w-2/3 bg-white/5 rounded" />
        <div className="h-4 w-16 bg-white/5 rounded pt-4 mt-2" />
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('-created_at');
  const searchTimerRef = useRef(null);

  const buildQuery = useCallback((pageNum) => {
    const params = new URLSearchParams();
    params.set('page', pageNum);
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
    if (category) params.set('project_type', category);
    params.set('ordering', sort);
    return params.toString();
  }, [debouncedSearch, category, sort]);

  const fetchPage = useCallback(async (pageNum, replace = false) => {
    if (replace) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    try {
      setError('');
      const qs = buildQuery(pageNum);
      const res = await api.get(`/projects/?${qs}`);
      const data = res.data.results || [];
      if (replace) {
        setProjects(data);
      } else {
        setProjects(prev => [...prev, ...data]);
      }
      setPage(pageNum);
      setHasNext(!!res.data.next);
    } catch {
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [buildQuery]);

  useEffect(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  useEffect(() => {
    return () => clearTimeout(searchTimerRef.current);
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value);
    }, 400);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      clearTimeout(searchTimerRef.current);
      setDebouncedSearch(search); // useEffect will trigger fetchPage
    }
  };

  const clearSearch = () => {
    setSearch('');
    setDebouncedSearch(''); // useEffect will trigger fetchPage
  };

  if (loading) {
    return (
      <div className="py-24 md:py-32 max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="mb-16">
          <div className="h-6 w-32 bg-white/5 rounded-full mb-6" />
          <div className="h-10 w-96 bg-white/5 rounded mb-4" />
          <div className="h-5 w-64 bg-white/5 rounded" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => <ProjectSkeleton key={n} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="py-24 md:py-32 max-w-7xl mx-auto px-6 sm:px-8 lg:px-16">
      <div className="mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6">
          <Code2 className="w-3.5 h-3.5" />
          The Workshop
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl md:text-5xl font-bold text-white mb-4">
          Brotherhood <span className="gradient-text">Projects</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl">
          See what the brethren are building. From side hustles to open-source tools.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search projects by name, tech, or description..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-800 border border-white/5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all"
          />
          {search && (
            <button onClick={clearSearch} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-surface-800 border border-white/5 text-sm text-slate-300 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all appearance-none cursor-pointer"
        >
          <option value="">All Categories</option>
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-surface-800 border border-white/5 text-sm text-slate-300 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all appearance-none cursor-pointer"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl mb-6 text-center">
          {error}
        </div>
      )}

      {!error && (!Array.isArray(projects) || projects.length === 0) ? (
          <div className="py-12 text-center text-slate-500">
            No projects match your filters. Try adjusting your search.
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Link key={project.id} to={`/project/${project.id}`} className="glass rounded-2xl overflow-hidden card-hover group block">
                  <CardPreview project={project} />

                  <div className="p-6">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-white truncate group-hover:text-brand-300 transition-colors">
                        {project.title || project.repo_name || 'Untitled'}
                      </h3>
                      {project.project_type && (
                        <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${BADGE_MAP[project.project_type] || BADGE_MAP.other}`}>
                          {BADGE_LABEL[project.project_type] || project.project_type}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-brand-300 mb-1">by {project.owner?.username || 'Unknown'}</p>
                    {project.technologies && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {project.technologies.split(',').slice(0, 3).map((tech, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-surface-800 text-slate-400 text-[11px] font-medium">
                            {tech.trim()}
                          </span>
                        ))}
                        {project.technologies.split(',').length > 3 && (
                          <span className="px-2 py-0.5 rounded-md bg-surface-800 text-slate-500 text-[11px]">
                            +{project.technologies.split(',').length - 3}
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-slate-400 text-sm flex-1 mb-6 line-clamp-2">{project.description}</p>

                    <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                      {project.repo_url && (
                        <a href={project.repo_url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-sm">
                          <GitBranch className="w-4 h-4" /> Code
                        </a>
                      )}
                      {project.demo_url && (
                        <a href={project.demo_url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1.5 text-sm">
                           <ExternalLink className="w-4 h-4" /> Live Site
                        </a>
                      )}
                      <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-brand-400 transition-colors" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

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
      </div>
    </div>
  );
}