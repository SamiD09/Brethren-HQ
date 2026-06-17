import { useState, useEffect } from 'react';
import { Globe, GitBranch, PenTool, FileText, ExternalLink } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

const SOURCE_ICONS = {
  github: GitBranch,
  figma: PenTool,
  manual: FileText,
};

const SOURCE_LABELS = {
  github: 'GitHub Repository',
  figma: 'Figma Design',
  manual: 'Project',
};

export default function CardPreview({ project }) {
  const [screenshotUrl, setScreenshotUrl] = useState(project.og_image_url || '');
  const [loadingScreenshot, setLoadingScreenshot] = useState(false);

  useEffect(() => {
    if (project.og_image_url) {
      setScreenshotUrl(project.og_image_url);
      return;
    }
    if (project.demo_url && project.source !== 'figma') {
      const controller = new AbortController();
      setLoadingScreenshot(true);
      fetch(`${API_BASE}/api/preview/screenshot/?url=${encodeURIComponent(project.demo_url)}`, { signal: controller.signal })
        .then(r => r.json())
        .then(data => {
          if (data.screenshot_url) {
            setScreenshotUrl(data.screenshot_url);
          }
        })
        .catch(err => {
          if (err.name !== 'AbortError') {
            setScreenshotUrl('');
          }
        })
        .finally(() => setLoadingScreenshot(false));
      return () => controller.abort();
    }
    setScreenshotUrl('');
  }, [project.og_image_url, project.demo_url, project.source]);

  const SourceIcon = SOURCE_ICONS[project.source] || Globe;
  const sourceLabel = SOURCE_LABELS[project.source] || 'Project';

  if (screenshotUrl) {
    return (
      <div className="aspect-video relative overflow-hidden">
        <img
          src={screenshotUrl}
          alt={project.title || project.repo_name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {project.demo_url && (
          <a
            href={project.demo_url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/80 text-white text-[10px] font-semibold hover:bg-green-500 transition-all shadow-lg"
          >
            <ExternalLink className="w-3 h-3" />
            Live
          </a>
        )}
        {project.source === 'github' && !project.demo_url && project.repo_url && (
          <a
            href={project.repo_url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-700/90 text-white text-[10px] font-semibold hover:bg-slate-600 transition-all shadow-lg"
          >
            <GitBranch className="w-3 h-3" />
            GitHub
          </a>
        )}
        {project.source === 'figma' && project.repo_url && (
          <a
            href={project.repo_url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-600/90 text-white text-[10px] font-semibold hover:bg-purple-500 transition-all shadow-lg"
          >
            <PenTool className="w-3 h-3" />
            Figma
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="aspect-video bg-gradient-to-br from-surface-800 to-surface-900 flex flex-col items-center justify-center gap-3 relative group">
      {loadingScreenshot ? (
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
            project.source === 'github' ? 'bg-slate-800 text-slate-500' :
            project.source === 'figma' ? 'bg-purple-500/10 text-purple-400' :
            'bg-brand-500/10 text-brand-400'
          }`}>
            <SourceIcon className="w-8 h-8" />
          </div>
          <p className="text-xs text-slate-600">{sourceLabel}</p>
        </>
      )}
      {project.demo_url && (
        <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/80 text-white text-[10px] font-semibold">
          <ExternalLink className="w-3 h-3" />
          Live
        </span>
      )}
    </div>
  );
}
