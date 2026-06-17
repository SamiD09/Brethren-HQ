import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, GitBranch, Globe, User, PenTool, FileText, Clock, Monitor, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { BADGE_MAP, BADGE_LABEL } from '../utils/badges';
import ShareButton from '../components/shared/ShareButton';

const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

const SOURCE_ICONS = {
  github: GitBranch,
  figma: PenTool,
  manual: FileText,
};

const SOURCE_LABELS = {
  github: 'GitHub Repository',
  figma: 'Figma Design',
  manual: 'Manual Entry',
};

function TechChip({ name }) {
  return (
    <span className="px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm font-medium hover:bg-brand-500/15 transition-all">
      {name.trim()}
    </span>
  );
}

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [figmaEmbedFailed, setFigmaEmbedFailed] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const iframeRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await api.get(`/projects/${projectId}/`);
        setProject(res.data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Project not found.');
        } else {
          setError('Failed to load project');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [projectId]);

  useEffect(() => {
    if (!project) return;
    if (project.og_image_url) {
      setScreenshotUrl(project.og_image_url);
      return;
    }
    if (!project.demo_url) {
      setScreenshotUrl('');
      return;
    }
    const controller = new AbortController();
    fetch(`${API_BASE}/api/preview/screenshot/?url=${encodeURIComponent(project.demo_url)}`, { signal: controller.signal })
      .then(r => r.json())
      .then(data => {
        if (data.screenshot_url) setScreenshotUrl(data.screenshot_url);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          console.warn('Screenshot fetch failed:', err);
        }
      });
    return () => controller.abort();
  }, [project]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="py-24 max-w-4xl mx-auto px-6 sm:px-8 lg:px-16">
        <div className="glass rounded-3xl p-8 md:p-12 text-center">
          <Globe className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Project Not Found</h2>
          <p className="text-slate-400 mb-6">{error || 'This project does not exist or is private.'}</p>
          <Link to="/projects" className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all">
            <ArrowLeft className="w-4 h-4" /> Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const SourceIcon = SOURCE_ICONS[project.source] || Globe;
  const projectType = project.project_type;
  const isCustomType = projectType && !['web', 'mobile', 'api', 'cli', 'design', 'docs', 'other', 'github', 'figma'].includes(projectType);

  return (
    <div className="py-16 md:py-24 max-w-6xl mx-auto px-6 sm:px-8 lg:px-16">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-2 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      {project.owner && (
        <p className="text-xs text-slate-600 mb-6">
          <Link to={`/profile/${project.owner.username}`} className="hover:text-brand-400 transition-colors text-slate-500">
            @{project.owner.username}
          </Link>
          {' / '}
          <span className="text-slate-400">{project.title || project.repo_name}</span>
        </p>
      )}

      <div className="max-w-5xl mx-auto">
        {/* Hero — Screenshot, OG Image, or Source Icon */}
        <div className="glass rounded-3xl overflow-hidden mb-8">
          {screenshotUrl ? (
            <div className="aspect-video relative">
              <img src={screenshotUrl} alt={project.title} loading="lazy" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-surface-900/30 to-transparent" />
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500/90 hover:bg-brand-500 text-white text-sm font-semibold transition-all shadow-lg"
                >
                  <ExternalLink className="w-4 h-4" />
                  Launch Live Demo
                </a>
              )}
            </div>
          ) : project.og_image_url ? (
            <div className="aspect-video relative">
              <img src={project.og_image_url} alt={project.title} loading="lazy" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-surface-900/30 to-transparent" />
            </div>
          ) : (
            <div className="aspect-video bg-gradient-to-br from-surface-800 to-surface-900 flex flex-col items-center justify-center gap-3">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                project.source === 'github' ? 'bg-slate-800 text-slate-500' :
                project.source === 'figma' ? 'bg-purple-500/10 text-purple-400' :
                'bg-brand-500/10 text-brand-400'
              }`}>
                <SourceIcon className="w-8 h-8" />
              </div>
              <p className="text-xs text-slate-600">{SOURCE_LABELS[project.source] || 'Project'}</p>
            </div>
          )}

          <div className="p-5 md:p-10">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {project.source && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-surface-800 text-slate-400 border border-white/5">
                  <SourceIcon className="w-3.5 h-3.5" />
                  {SOURCE_LABELS[project.source] || project.source}
                </span>
              )}
              {projectType && (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${BADGE_MAP[projectType] || BADGE_MAP.other}`}>
                  {BADGE_LABEL[projectType] || (isCustomType ? projectType : projectType)}
                </span>
              )}
              {!project.is_public && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Private
                </span>
              )}
              <ShareButton
                url={window.location.href}
                title={project.title || project.repo_name || 'Project'}
                description={project.description || ''}
                className="ml-auto"
              />
            </div>

            <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-4xl font-bold text-white mb-4">
              {project.title || project.repo_name || 'Untitled Project'}
            </h1>

            <Link
              to={`/profile/${project.owner.username}`}
              className="inline-flex items-center gap-2 mb-5 px-3 py-1.5 rounded-full bg-surface-800/60 border border-white/5 hover:border-brand-500/30 hover:text-brand-300 transition-all text-sm text-slate-400"
            >
              <User className="w-3.5 h-3.5" />
              <span>by</span>
              <span className="font-semibold text-white">{project.owner.username}</span>
            </Link>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Created {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Updated {new Date(project.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Figma embed */}
        {project.source === 'figma' && project.repo_url && (
          <div className="glass rounded-2xl overflow-hidden mb-8">
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">Figma Design</h3>
              <a href={project.repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors">
                Open in Figma <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="aspect-video relative bg-surface-900">
              {figmaEmbedFailed ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <PenTool className="w-12 h-12 text-slate-600" />
                  <p className="text-slate-400 text-sm">Unable to embed this Figma file</p>
                  <a
                    href={project.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors"
                  >
                    Open in Figma →
                  </a>
                </div>
              ) : (
                <iframe
                  src={`https://www.figma.com/embed?embed_host=brethrenhq&url=${encodeURIComponent(project.repo_url)}`}
                  title="Figma Design"
                  className="w-full h-full"
                  allowFullScreen
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  onError={() => setFigmaEmbedFailed(true)}
                />
              )}
            </div>
          </div>
        )}

        {/* Live Preview (iframe proxy) */}
        {project.demo_url && (
          <div className="glass rounded-2xl overflow-hidden mb-8">
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white flex items-center gap-2">
                <Monitor className="w-4 h-4" /> Live Preview
              </h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => { setShowLivePreview(!showLivePreview); setPreviewError(''); }}
                  className={`text-xs font-medium transition-colors ${showLivePreview ? 'text-brand-400' : 'text-slate-400 hover:text-white'}`}
                >
                  {showLivePreview ? 'Hide Preview' : 'Show Preview'}
                </button>
                <a href={project.demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors">
                  Open Full <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            {showLivePreview && (
              <div className="aspect-video relative bg-surface-900">
                {previewError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <AlertTriangle className="w-10 h-10 text-amber-500/60" />
                    <p className="text-slate-400 text-sm max-w-xs text-center">{previewError}</p>
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors"
                    >
                      Open in new tab →
                    </a>
                  </div>
                ) : (
                  <iframe
                    ref={iframeRef}
                    src={`${API_BASE}/api/preview/iframe/?url=${encodeURIComponent(project.demo_url)}`}
                    title="Live Preview"
                    className="w-full h-full border-0"
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                    onError={() => setPreviewError('Failed to load preview. The site may be down or blocking embeds.')}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Content grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {project.description && (
              <div className="glass rounded-2xl p-6 md:p-8">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-white mb-4">About</h2>
                <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{project.description}</p>
              </div>
            )}

            {project.technologies && (
              <div className="glass rounded-2xl p-6 md:p-8">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-white mb-4">Technologies Used</h2>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.split(',').map((tech, i) => (
                    <TechChip key={i} name={tech} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="glass rounded-2xl p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white mb-4">Links</h3>
              <div className="space-y-3">
                {project.source === 'figma' && project.repo_url ? (
                  <a href={project.repo_url} target="_blank" rel="noreferrer" title={project.repo_url} className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50 hover:bg-surface-800 border border-white/5 hover:border-brand-500/30 transition-all group">
                    <PenTool className="w-5 h-5 text-slate-400 group-hover:text-brand-400" />
                    <div>
                      <p className="text-sm font-medium text-white">Figma File</p>
                      <p className="text-xs text-slate-500 truncate max-w-[30ch]">{project.repo_url}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-500 ml-auto shrink-0" />
                  </a>
                ) : project.repo_url ? (
                  <a href={project.repo_url} target="_blank" rel="noreferrer" title={project.repo_url} className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50 hover:bg-surface-800 border border-white/5 hover:border-brand-500/30 transition-all group">
                    <GitBranch className="w-5 h-5 text-slate-400 group-hover:text-brand-400" />
                    <div>
                      <p className="text-sm font-medium text-white">Repository</p>
                      <p className="text-xs text-slate-500 truncate max-w-[30ch]">{project.repo_url}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-500 ml-auto shrink-0" />
                  </a>
                ) : null}
                {project.demo_url && (
                  <a href={project.demo_url} target="_blank" rel="noreferrer" title={project.demo_url} className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50 hover:bg-surface-800 border border-white/5 hover:border-brand-500/30 transition-all group">
                    <ExternalLink className="w-5 h-5 text-slate-400 group-hover:text-brand-400" />
                    <div>
                      <p className="text-sm font-medium text-white">Live Demo</p>
                      <p className="text-xs text-slate-500 truncate max-w-[30ch]">{project.demo_url}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-500 ml-auto shrink-0" />
                  </a>
                )}
                {!project.repo_url && !project.demo_url && (
                  <p className="text-sm text-slate-500 text-center py-4">No links available</p>
                )}
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white mb-3">Source</h3>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50 border border-white/5">
                <SourceIcon className="w-5 h-5 text-slate-400" />
                <span className="text-sm text-slate-300 capitalize">{SOURCE_LABELS[project.source] || project.source}</span>
              </div>
              {project.repo_name && (
                <p className="text-xs text-slate-500 mt-2">Repo: {project.repo_name}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}