import { Globe, ExternalLink } from 'lucide-react';

export default function CardPreview({ project }) {
  const hasOgImage = !!project.og_image_url;
  const hasDemoUrl = !!project.demo_url;

  if (!hasOgImage && !hasDemoUrl) {
    return (
      <div className="aspect-video bg-surface-800 flex items-center justify-center">
        <Globe className="w-10 h-10 text-slate-600" />
      </div>
    );
  }

  if (hasOgImage) {
    return (
      <div className="aspect-video relative overflow-hidden">
        <img
          src={project.og_image_url}
          alt={project.title || project.repo_name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {hasDemoUrl && (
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
      </div>
    );
  }

  const domain = (() => {
    try {
      return new URL(project.demo_url).hostname.replace(/^www\./, '');
    } catch {
      return 'Live Demo';
    }
  })();

  return (
    <div className="aspect-video bg-gradient-to-br from-brand-600/20 to-purple-600/20 flex flex-col items-center justify-center gap-2 relative group">
      <Globe className="w-8 h-8 text-brand-400/60" />
      <span className="text-xs text-slate-500 max-w-[80%] truncate">{domain}</span>
      <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/80 text-white text-[10px] font-semibold">
        <ExternalLink className="w-3 h-3" />
        Live
      </span>
    </div>
  );
}
