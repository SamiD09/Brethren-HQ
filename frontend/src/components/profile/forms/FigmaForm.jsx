import { useState, useEffect } from 'react';
import { PenTool, Loader2, AlertCircle, Link, Check, X, ChevronRight, FileText } from 'lucide-react';
import api from '../../../services/api';
import { TYPE_OPTIONS } from '../../../utils/badges';
import ProjectTypeSelect from './ProjectTypeSelect';

export default function FigmaForm({ onCreated, onCancel }) {
  const [availableFiles, setAvailableFiles] = useState([]);
  const [hasTeams, setHasTeams] = useState(false);
  const [modalLoading, setModalLoading] = useState(true);
  const [selectedKeys, setSelectedKeys] = useState(new Set());
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');

  const [pasteUrl, setPasteUrl] = useState('');
  const [validatingUrl, setValidatingUrl] = useState(false);
  const [validatedFile, setValidatedFile] = useState(null);
  const [pasteError, setPasteError] = useState('');

  const [projectType, setProjectType] = useState('');
  const [customType, setCustomType] = useState('');
  const [projectTitle, setProjectTitle] = useState('');

  useEffect(() => {
    api.get('/figma/files/')
      .then((res) => {
        setAvailableFiles(res.data.files || []);
        setHasTeams(res.data.has_teams || false);
      })
      .catch(() => {
        setAvailableFiles([]);
        setHasTeams(false);
      })
      .finally(() => setModalLoading(false));
  }, []);

  const toggleSelectFile = (fileKey) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(fileKey)) next.delete(fileKey);
      else next.add(fileKey);
      return next;
    });
  };

  const handleValidateUrl = async () => {
    if (!pasteUrl.trim()) return;
    setValidatingUrl(true);
    setPasteError('');
    setValidatedFile(null);
    try {
      const res = await api.post('/figma/files/validate/', { url: pasteUrl.trim() });
      setValidatedFile(res.data);
    } catch (err) {
      setPasteError(err.response?.data?.detail || 'Failed to validate file');
    } finally {
      setValidatingUrl(false);
    }
  };

  const handleCreateProjects = async () => {
    if (selectedKeys.size === 0 && !validatedFile) return;
    const finalType = customType.trim() || projectType;
    if (!finalType) {
      setError('Please select or type a project type');
      return;
    }
    setImporting(true);
    setError('');

    try {
      const filesToImport = validatedFile
        ? [validatedFile]
        : availableFiles.filter((f) => selectedKeys.has(f.file_key));

      const importRes = await api.post('/figma/files/import/', { files: filesToImport });

      const imported = importRes.data?.imported || [];
      for (const file of imported) {
        await api.post('/projects/', {
          source: 'figma',
          project_type: finalType,
          title: projectTitle.trim() || file.file_name,
          repo_url: file.figma_url || `https://www.figma.com/file/${file.file_key}`,
          description: '',
          technologies: '',
          demo_url: '',
          og_image_url: file.thumbnail_url || '',
        });
      }

      onCreated();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create project');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-5 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
          <PenTool className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">Figma Design File</p>
          <p className="text-xs text-slate-500">Browse or paste a file URL</p>
        </div>
      </div>

      <div className="mb-4">
        <ProjectTypeSelect
          value={projectType}
          onChange={(e) => setProjectType(e.target.value)}
          options={TYPE_OPTIONS}
          customType={customType}
          onCustomTypeChange={setCustomType}
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Project Name</label>
        <input
          type="text"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          placeholder="e.g., My Design System"
          className="w-full bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
        />
      </div>

      {modalLoading ? (
        <div className="text-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-purple-400 mx-auto" />
        </div>
      ) : availableFiles.length === 0 && !hasTeams ? (
        <div>
          <div className="text-center py-4">
            <FileText className="w-12 h-12 text-slate-700 mx-auto mb-2" />
            <p className="text-sm text-slate-400">Paste a Figma file URL to create a project</p>
          </div>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={pasteUrl}
              onChange={(e) => { setPasteUrl(e.target.value); setValidatedFile(null); setPasteError(''); }}
              placeholder="https://www.figma.com/file/..."
              className="flex-1 bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 transition-colors"
              onKeyDown={(e) => { if (e.key === 'Enter' && pasteUrl.trim()) handleValidateUrl(); }}
            />
            <button
              onClick={handleValidateUrl}
              disabled={!pasteUrl.trim() || validatingUrl}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white font-medium rounded-xl hover:bg-purple-500 transition-all disabled:opacity-50 text-sm shrink-0"
            >
              {validatingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link className="w-4 h-4" />}
              {validatingUrl ? '...' : 'Add'}
            </button>
          </div>
          {pasteError && <p className="text-xs text-red-400 mb-2">{pasteError}</p>}
          {validatedFile && (
            <div className="flex items-center gap-3 p-3 rounded-xl border border-purple-500/20 bg-purple-500/10">
              <div className="w-10 h-8 rounded-lg overflow-hidden bg-surface-800 shrink-0">
                {validatedFile.thumbnail_url ? (
                  <img src={validatedFile.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PenTool className="w-4 h-4 text-slate-600" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{validatedFile.file_name}</p>
                <p className="text-xs text-slate-500 truncate">{validatedFile.file_key}</p>
              </div>
              <Check className="w-4 h-4 text-purple-400 shrink-0" />
            </div>
          )}
        </div>
      ) : availableFiles.length === 0 ? (
        <div className="text-center py-8">
          <FileText className="w-12 h-12 text-slate-700 mx-auto mb-2" />
          <p className="text-sm text-slate-400">No Figma files found</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {availableFiles.map((file) => (
            <button
              key={file.file_key}
              type="button"
              onClick={() => toggleSelectFile(file.file_key)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                selectedKeys.has(file.file_key)
                  ? 'bg-purple-500/10 border-purple-500/30'
                  : 'bg-surface-800/50 border-white/5 hover:border-white/10'
              }`}
            >
              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                selectedKeys.has(file.file_key)
                  ? 'bg-purple-500 border-purple-500'
                  : 'border-slate-600'
              }`}>
                {selectedKeys.has(file.file_key) && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className="w-12 h-9 rounded-lg overflow-hidden bg-surface-800 shrink-0">
                {file.thumbnail_url ? (
                  <img src={file.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PenTool className="w-4 h-4 text-slate-600" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{file.file_name}</p>
                <p className="text-xs text-slate-500 truncate">
                  {file.team_name || 'Personal Drafts'}
                  {file.project_name && ` / ${file.project_name}`}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5">
        <p className="text-xs text-slate-500">
          {validatedFile ? '1 file ready' : `${selectedKeys.size} file${selectedKeys.size !== 1 ? 's' : ''} selected`}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-all">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreateProjects}
            disabled={(selectedKeys.size === 0 && !validatedFile) || importing}
            className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-medium rounded-xl hover:from-purple-500 hover:to-purple-600 transition-all disabled:opacity-50 text-sm"
          >
            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {importing ? 'Creating...' : `Create Project${selectedKeys.size > 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}
