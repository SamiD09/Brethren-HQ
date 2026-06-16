import { useState, useEffect } from 'react';
import { Globe, ExternalLink } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

export default function CardPreview({ project }) {
  const hasDemoUrl = !!project.demo_url;
  const [screenshotUrl, setScreenshotUrl] = useState(project.og_image_url || '');
  const [loadingScreenshot, setLoadingScreenshot] = useState(false);

  useEffect(() => {
    if (project.og_image_url) {
      setScreenshotUrl(project.og_image_url);
      return;
    }
    if (!project.demo_url) {
      setScreenshotUrl('');
      return;
    }
    const controller = new AbortController();
    setLoadingScreenshot(true);
    fetch(`${API_BASE}/api/preview/screenshot/?url=${encodeURIComponent(project.demo_url)}`, { signal: controller.signal })
      .then(r => r.json())
      .then(data => {
        if (data.screenshot_url) {
          setScreenshotUrl(data.screenshot_url);
        } else {
          setScreenshotUrl('');
        }
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setScreenshotUrl('');
        }
      })
      .finally(() => setLoadingScreenshot(false));
    return () => controller.abort();
  }, [project.demo_url, project.og_image_url]);

  if (!screenshotUrl && !hasDemoUrl) {
    return (
      <div className="aspect-video bg-surface-800 flex items-center justify-center">
        <Globe className="w-10 h-10 text-slate-600" />
      </div>
    );
  }

  if (screenshotUrl) {
    return (
      <div className="aspect-video relative overflow-hidden">
        <img
          src={screenshotUrl}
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
      {loadingScreenshot ? (
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          <Globe className="w-8 h-8 text-brand-400/60" />
          <span className="text-xs text-slate-500 max-w-[80%] truncate">{domain}</span>
        </>
      )}
      <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/80 text-white text-[10px] font-semibold">
        <ExternalLink className="w-3 h-3" />
        Live
      </span>
    </div>
  );
}