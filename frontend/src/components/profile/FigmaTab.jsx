import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PenTool, ExternalLink, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { BADGE_MAP, BADGE_LABEL } from '../../utils/badges';

export default function FigmaTab() {
  const [figmaProjects, setFigmaProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFigmaProjects = async () => {
      try {
        const res = await api.get('/projects/my_projects/');
        const allProjects = res.data.results || res.data || [];
        setFigmaProjects(allProjects.filter(p => p.source === 'figma'));
      } catch (err) {
        console.error('Failed to fetch Figma projects', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFigmaProjects();
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center">
          <PenTool className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Figma Designs</h3>
          <p className="text-sm text-slate-400">Your design projects</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
        </div>
      ) : figmaProjects.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
            <svg viewBox="0 0 38 57" fill="none" className="w-6 h-8">
              <path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z" fill="#1ABCFE"/>
              <path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z" fill="#0ACF83"/>
              <path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z" fill="#FF7262"/>
              <path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z" fill="#F24E1E"/>
              <path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z" fill="#A259FF"/>
            </svg>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No Figma Projects Yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            When you add a project with Figma as the source, it will appear here.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {figmaProjects.map((project) => (
            <Link key={project.id} to={`/project/${project.id}`} className="glass rounded-2xl p-5 card-hover group block">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                  <PenTool className="w-4 h-4 text-purple-400" />
                </div>
                {project.project_type && (
                  <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${BADGE_MAP[project.project_type] || BADGE_MAP.other}`}>
                    {BADGE_LABEL[project.project_type] || project.project_type}
                  </span>
                )}
              </div>
              <h5 className="font-[family-name:var(--font-display)] text-sm font-bold text-white truncate group-hover:text-brand-300 transition-colors mb-1">
                {project.title || 'Untitled Design'}
              </h5>
              {project.description && (
                <p className="text-xs text-slate-500 line-clamp-2 mb-3">{project.description}</p>
              )}
              {project.repo_url && (
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ExternalLink className="w-3 h-3" />
                  <span className="truncate">{project.repo_url}</span>
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
