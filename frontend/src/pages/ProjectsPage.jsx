import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, GitBranch, Code2, Globe, ArrowRight, Loader2 } from 'lucide-react';
import api from '../services/api';
import { BADGE_MAP, BADGE_LABEL } from '../utils/badges';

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
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  useEffect(() => {
    fetchPage(1, true);
  }, []);

  const fetchPage = async (pageNum, replace = false) => {
    if (replace) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    try {
      const res = await api.get(`/projects/?page=${pageNum}`);
      const data = res.data.results || [];
      if (replace) {
        setProjects(data);
      } else {
        setProjects(prev => [...prev, ...data]);
      }
      setPage(pageNum);
      setHasNext(!!res.data.next);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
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

      <div>
        {!Array.isArray(projects) || projects.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            No projects found. Be the first to add one!
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Link key={project.id} to={`/project/${project.id}`} className="glass rounded-2xl overflow-hidden card-hover group block">
                  {/* Preview Image */}
                  <div className="aspect-video bg-surface-800 flex items-center justify-center overflow-hidden">
                    {project.og_image_url ? (
                      <img
                        src={project.og_image_url}
                        alt={project.title || project.repo_name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <Globe className="w-10 h-10 text-slate-600" />
                    )}
                  </div>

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
                    <p className="text-sm text-brand-300 mb-1">by {project.owner.username}</p>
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
                          <ExternalLink className="w-4 h-4" /> Live Demo
                        </a>
                      )}
                      <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-brand-400 transition-colors" />
                    </div>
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
      </div>
    </div>
  );
}
