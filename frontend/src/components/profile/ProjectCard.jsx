import { ExternalLink, GitBranch, Edit3, Trash2, Globe } from 'lucide-react';

const badgeMap = {
  github: 'text-brand-400 bg-brand-500/10',
  figma: 'text-purple-400 bg-purple-500/10',
  web: 'text-sky-400 bg-sky-500/10',
  mobile: 'text-emerald-400 bg-emerald-500/10',
  api: 'text-amber-400 bg-amber-500/10',
  cli: 'text-slate-400 bg-slate-500/10',
  design: 'text-pink-400 bg-pink-500/10',
  docs: 'text-cyan-400 bg-cyan-500/10',
  other: 'text-slate-400 bg-slate-500/10',
};
const badgeLabel = {
  github: 'GitHub', figma: 'Figma', web: 'Web App',
  mobile: 'Mobile App', api: 'API / Library', cli: 'CLI Tool',
  design: 'Design / UI', docs: 'Documentation', other: 'Other',
};

export default function ProjectCard({ project, isOwner, onEdit, onDelete }) {
  return (
    <div className="glass rounded-2xl overflow-hidden group card-hover">
      {/* Preview Image */}
      <div className="aspect-video bg-surface-800 flex items-center justify-center overflow-hidden">
        {project.og_image_url ? (
          <img
            src={project.og_image_url}
            alt={project.title || project.repo_name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <Globe className="w-10 h-10 text-slate-600" />
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white truncate">
            {project.title || project.repo_name || 'Untitled Project'}
          </h3>
          <div className="flex items-center gap-1.5 shrink-0">
            {project.project_type && (
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badgeMap[project.project_type] || badgeMap.other}`}>
                {badgeLabel[project.project_type] || project.project_type}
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

        {/* Links */}
        <div className="flex items-center gap-3 mb-4">
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-xs"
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
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Live Demo
            </a>
          )}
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
