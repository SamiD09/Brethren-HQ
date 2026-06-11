import { Link } from 'react-router-dom';
import { ExternalLink, GitBranch, Edit3, Trash2, Globe, ArrowRight } from 'lucide-react';
import { BADGE_MAP, BADGE_LABEL } from '../../utils/badges';

export default function ProjectCard({ project, isOwner, onEdit, onDelete }) {
  return (
    <div className="glass rounded-2xl overflow-hidden group card-hover">
      <Link to={`/project/${project.id}`}>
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
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Link to={`/project/${project.id}`} className="min-w-0">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white truncate hover:text-brand-300 transition-colors">
              {project.title || project.repo_name || 'Untitled Project'}
            </h3>
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            {project.project_type && (
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${BADGE_MAP[project.project_type] || BADGE_MAP.other}`}>
                {BADGE_LABEL[project.project_type] || project.project_type}
              </span>
            )}
            {isOwner && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                project.is_public
                  ? 'bg-green-500/10 text-green-400'
                  : 'bg-amber-500/10 text-amber-400'
              }`}>
                {project.is_public ? 'Public' : 'Private'}
              </span>
            )}
          </div>
        </div>

        {project.description && (
          <p className="text-slate-400 text-sm line-clamp-2 mb-4">
            {project.description}
          </p>
        )}

        {project.technologies && (
          <div className="flex flex-wrap gap-1.5 mb-4">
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

        {/* Links */}
        <div className="flex items-center gap-3 mb-4">
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Repository
            </a>
          )}
          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1.5 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Live Demo
            </a>
          )}
          <Link to={`/project/${project.id}`} className="ml-auto text-slate-500 hover:text-brand-400 transition-colors">
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Owner-only actions */}
        {isOwner && (
          <div className="flex items-center gap-2 pt-3 border-t border-white/5">
            <button
              onClick={() => onEdit(project)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              onClick={() => onDelete(project)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
