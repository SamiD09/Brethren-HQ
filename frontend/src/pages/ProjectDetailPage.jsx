import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, GitBranch, Globe, User, PenTool, FileText, Clock } from 'lucide-react';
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

function FallbackPreview({ icon: Icon, label, url }) {
  const content = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
        Icon === GitBranch ? 'bg-slate-800 text-slate-500' :
        Icon === PenTool ? 'bg-purple-500/10 text-purple-400' :
        'bg-brand-500/10 text-brand-400'
      }`}>
        <Icon className="w-8 h-8" />
      </div>
      <p className="text-xs text-slate-600">{label}</p>
    </div>
  );

  if (url) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="block w-full h-full relative group">
        {content}
      </a>
    );
  }
  return content;
}

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [figmaEmbedFailed, setFigmaEmbedFailed] = useState(false);
  const [figmaFirstPageId, setFigmaFirstPageId] = useState('');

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
    if (!project.demo_url || project.source === 'figma') {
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

  useEffect(() => {
    if (project?.source !== 'figma' || !project?.repo_url) return;
    const match = project.repo_url.match(/\/(?:file|board|design)\/([a-zA-Z0-9_-]+)/);
    if (!match) return;
    const fileKey = match[1];
    api.post('/figma/files/validate/', { url: fileKey })
      .then(res => {
        if (res.data?.first_page_id) setFigmaFirstPageId(res.data.first_page_id);
      })
      .catch(() => {});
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

  const demoDomain = (() => {
    try {
      return new URL(project.demo_url).hostname.replace(/^www\./, '');
    } catch {
      return 'Live Site';
    }
  })();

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
        {/* ═══ Unified Hero Preview — same structure for ALL types ═══ */}
        <div className="glass rounded-3xl overflow-hidden mb-8">
          {/* Badge bar at top */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-white/5">
            <div className="flex items-center gap-3">
              {project.source === 'figma' && project.repo_url && (
                <a href={project.repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 transition-colors font-semibold">
                  Open in Figma <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {project.source === 'github' && project.repo_url && (
                <a href={project.repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors font-semibold">
                  Open on GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {project.demo_url && (
                <a href={project.demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors font-semibold">
                  View Site <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* Preview area — based on source type */}
          <div className="aspect-video relative bg-surface-900">
            {/* FIGMA: embed or fallback */}
            {project.source === 'figma' && project.repo_url && (
              figmaEmbedFailed ? (
                <FallbackPreview icon={PenTool} label="Figma Design" url={project.repo_url} />
              ) : (
                <iframe
                  src={`https://www.figma.com/embed?embed_host=brethrenhq&url=${encodeURIComponent(project.repo_url)}${figmaFirstPageId ? `&node-id=${encodeURIComponent(figmaFirstPageId)}` : ''}`}
                  title="Figma Design"
                  className="w-full h-full"
                  allowFullScreen
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  onError={() => setFigmaEmbedFailed(true)}
                />
              )
            )}

            {/* URL: screenshot or fallback */}
            {project.source !== 'figma' && project.demo_url && (
              screenshotUrl ? (
                <>
                  <img src={screenshotUrl} alt={project.title} loading="lazy" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-900 via-surface-900/30 to-transparent" />
                </>
              ) : (
                <FallbackPreview icon={Globe} label={demoDomain} url={project.demo_url} />
              )
            )}

            {/* GITHUB without demo_url: repo icon */}
            {project.source === 'github' && !project.demo_url && (
              <FallbackPreview icon={GitBranch} label={project.repo_name || 'GitHub Repository'} url={project.repo_url} />
            )}

            {/* MANUAL without demo_url: generic icon */}
            {project.source === 'manual' && !project.demo_url && (
              <FallbackPreview icon={FileText} label="Project" />
            )}
          </div>

          {/* Metadata below preview */}
          <div className="p-5 md:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                {projectType && (
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border border-white/5 ${BADGE_MAP[projectType] || BADGE_MAP.other}`}>
                    {BADGE_LABEL[projectType] || projectType}
                  </span>
                )}
                {!project.is_public && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Private
                  </span>
                )}
              </div>
              <ShareButton
                url={window.location.href}
                title={project.title || project.repo_name || 'Project'}
                description={project.description || ''}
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

        {/* Content grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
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
                      <p className="text-sm font-medium text-white">Live Site</p>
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
