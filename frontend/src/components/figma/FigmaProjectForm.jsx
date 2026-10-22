import { useState, useEffect, useCallback } from 'react';
import { PenTool, Loader2, ArrowLeft, Link, Check, X } from 'lucide-react';
import api from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { TYPE_OPTIONS } from '../../utils/badges';
import ProjectTypeSelect from '../profile/forms/ProjectTypeSelect';

export default function FigmaProjectForm({ onSuccess, onCancel, initialUrl = '' }) {
  const [step, setStep] = useState(1);
  const [pasteUrl, setPasteUrl] = useState(initialUrl);
  const [validating, setValidating] = useState(false);
  const [validatedFile, setValidatedFile] = useState(null);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const [projectTitle, setProjectTitle] = useState('');
  const [projectType, setProjectType] = useState('');
  const [customType, setCustomType] = useState('');
  const [description, setDescription] = useState('');
  const [technologies, setTechnologies] = useState('');

  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [selectedFrame, setSelectedFrame] = useState(null);

  const debouncedUrl = useDebounce(pasteUrl, 1000);

  const handleValidate = useCallback(async (isAuto = false) => {
    if (!pasteUrl.trim()) return;
    setValidating(true);
    setError('');
    try {
      const res = await api.post('/figma/files/validate/', { url: pasteUrl.trim() });
      setValidatedFile(res.data);
      setProjectTitle(res.data.file_name || '');
      const pagesData = res.data.pages || [];
      setPages(pagesData);
      if (pagesData.length > 0) {
        setSelectedPage(pagesData[0]);
        if (pagesData[0].frames?.length > 0) {
          setSelectedFrame(pagesData[0].frames[0]);
        }
      }
      setStep(2);
    } catch (err) {
      if (!isAuto) {
        setError(err.response?.data?.detail || 'Failed to validate Figma URL');
      }
    } finally {
      setValidating(false);
    }
  }, [pasteUrl]);

  useEffect(() => {
    if (!debouncedUrl.trim()) return;
    if (debouncedUrl.includes('figma.com') || debouncedUrl.length > 20) {
      handleValidate(true);
    }
  }, [debouncedUrl, handleValidate]);

  const handleCreate = async () => {
    const finalType = customType.trim() || projectType;
    if (!finalType) {
      setError('Please select a project type');
      return;
    }
    setCreating(true);
    setError('');
    try {
      let thumbnailUrl = validatedFile.thumbnail_url || '';
      if (selectedFrame?.node_id && validatedFile?.file_key) {
        try {
          const imgRes = await api.post('/figma/files/export-image/', {
            file_key: validatedFile.file_key,
            node_id: selectedFrame.node_id,
          });
          if (imgRes.data.image_url) {
            thumbnailUrl = imgRes.data.image_url;
          }
        } catch (err) {
          console.warn('Figma frame export failed, using fallback thumbnail:', err?.response?.data?.detail || err.message);
        }
      }

      await api.post('/figma/files/import/', { files: [validatedFile] });
      const res = await api.post('/projects/', {
        source: 'figma',
        project_type: finalType,
        title: projectTitle.trim() || validatedFile.file_name,
        repo_url: validatedFile.figma_url,
        description: description.trim(),
        technologies: technologies.trim(),
        demo_url: '',
        og_image_url: thumbnailUrl,
      });
      onSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Dismiss error" className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      {step === 1 ? (
        <>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Figma Design File</p>
              <p className="text-xs text-slate-500">Paste a Figma file URL</p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={pasteUrl}
              onChange={(e) => { setPasteUrl(e.target.value); setError(''); }}
              placeholder="https://www.figma.com/file/..."
              className="flex-1 bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
              onKeyDown={(e) => { if (e.key === 'Enter') handleValidate(); }}
            />
            <button
              onClick={() => handleValidate()}
              disabled={!pasteUrl.trim() || validating}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white font-medium rounded-xl hover:bg-purple-500 transition-all disabled:opacity-50 text-sm shrink-0"
            >
              {validating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link className="w-4 h-4" />}
              {validating ? '...' : 'Continue'}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setStep(1)} className="text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                <PenTool className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Create Figma Project</p>
                <p className="text-xs text-slate-500">{validatedFile?.file_name}</p>
              </div>
            </div>
          </div>

          {/* Page tabs */}
          {pages.length > 1 && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Page</label>
              <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                {pages.map((page) => (
                  <button
                    key={page.node_id}
                    onClick={() => {
                      setSelectedPage(page);
                      setSelectedFrame(page.frames?.[0] || null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                      selectedPage?.node_id === page.node_id
                        ? 'bg-purple-600 text-white'
                        : 'bg-surface-800 text-slate-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {page.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Frame picker grid */}
          {selectedPage?.frames?.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Pick a thumbnail</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {selectedPage.frames.map((frame) => (
                  <button
                    key={frame.node_id}
                    type="button"
                    onClick={() => setSelectedFrame(frame)}
                    className={`relative aspect-video rounded-xl overflow-hidden border-2 transition-all ${
                      selectedFrame?.node_id === frame.node_id
                        ? 'border-purple-500 ring-2 ring-purple-500/30'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    {frame.image_url ? (
                      <img src={frame.image_url} alt={frame.name} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-surface-800">
                        <PenTool className="w-5 h-5 text-slate-600" />
                      </div>
                    )}
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-[10px] text-white font-medium truncate max-w-[90%]">
                      {frame.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Fallback: generic thumbnail if no pages/frames */}
          {pages.length === 0 && validatedFile?.thumbnail_url && (
            <div className="rounded-xl overflow-hidden border border-white/5">
              <img src={validatedFile.thumbnail_url} alt="" className="w-full aspect-video object-cover" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Project Title</label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g., My Design System"
              className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
            />
          </div>

          <ProjectTypeSelect
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            options={TYPE_OPTIONS}
            customType={customType}
            onCustomTypeChange={setCustomType}
          />

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Optional project description"
              className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors resize-none placeholder-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Technologies</label>
            <input
              type="text"
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
              placeholder="React, TypeScript, Tailwind (comma-separated)"
              className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors placeholder-slate-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
            <button onClick={onCancel} className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-all">
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={creating}
              className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-medium rounded-xl hover:from-purple-500 hover:to-purple-600 transition-all disabled:opacity-50 text-sm"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
