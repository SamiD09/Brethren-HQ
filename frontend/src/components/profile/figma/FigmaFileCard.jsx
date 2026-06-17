import { PenTool, ExternalLink, Eye, EyeOff, Trash2, Layers, Users, FolderOpen } from 'lucide-react';

function Grid3x3Icon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}

export default function FigmaFileCard({ file, onTogglePublic, onDelete }) {
  return (
    <div className="glass rounded-2xl overflow-hidden card-hover group">
      <div className="aspect-video relative bg-surface-800">
        {file.thumbnail_url ? (
          <img src={file.thumbnail_url} alt={file.file_name} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <PenTool className="w-8 h-8 text-slate-700" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-900/60 to-transparent" />
        <div className="absolute top-2 right-2 flex items-center gap-1.5">
          <button
            onClick={() => onTogglePublic(file.id)}
            className="p-1.5 rounded-lg bg-black/40 backdrop-blur-sm hover:bg-black/60 transition-all"
            title={file.is_public ? 'Make private' : 'Make public'}
          >
            {file.is_public ? <Eye className="w-3.5 h-3.5 text-green-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
          </button>
          <button
            onClick={() => onDelete(file.id)}
            className="p-1.5 rounded-lg bg-black/40 backdrop-blur-sm hover:bg-red-500/20 transition-all"
            title="Remove from profile"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-red-400" />
          </button>
        </div>
      </div>
      <div className="p-4">
        <h5 className="font-[family-name:var(--font-display)] text-sm font-bold text-white truncate group-hover:text-brand-300 transition-colors mb-2">
          {file.file_name}
        </h5>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mb-3">
          {file.pages_count != null && (
            <span className="flex items-center gap-1"><Layers className="w-3 h-3" />{file.pages_count} pages</span>
          )}
          {file.components_count != null && (
            <span className="flex items-center gap-1"><Grid3x3Icon className="w-3 h-3" />{file.components_count} components</span>
          )}
          {file.team_name && (
            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{file.team_name}</span>
          )}
          {file.project_name && (
            <span className="flex items-center gap-1"><FolderOpen className="w-3 h-3" />{file.project_name}</span>
          )}
        </div>
        <a
          href={file.figma_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors"
        >
          Open in Figma <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
