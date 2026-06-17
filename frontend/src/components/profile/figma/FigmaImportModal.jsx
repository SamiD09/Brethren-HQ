import { useState } from 'react';
import { PenTool, Loader2, X, Check, FileText, Link, Plus, ChevronRight } from 'lucide-react';
import api from '../../../services/api';

export default function FigmaImportModal({ isOpen, onClose, onImported }) {
  const [files, setFiles] = useState([]);
  const [hasTeams, setHasTeams] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [pasteUrl, setPasteUrl] = useState('');
  const [validatingUrl, setValidatingUrl] = useState(false);
  const [validatedFile, setValidatedFile] = useState(null);
  const [pasteError, setPasteError] = useState('');
  const [fetchError, setFetchError] = useState('');

  const fetchFiles = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res = await api.get('/figma/files/');
      setFiles(res.data.files || []);
      setHasTeams(res.data.has_teams || false);
    } catch {
      setFetchError('Failed to fetch Figma files');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    fetchFiles();
    setSelectedKeys(new Set());
    setPasteUrl('');
    setValidatedFile(null);
    setPasteError('');
  };

  const toggleSelectFile = (fileKey) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(fileKey)) next.delete(fileKey);
      else next.add(fileKey);
      return next;
    });
  };

  const handleImport = async () => {
    if (selectedKeys.size === 0) return;
    setImporting(true);
    try {
      const filesToImport = files.filter((f) => selectedKeys.has(f.file_key));
      await api.post('/figma/files/import/', { files: filesToImport });
      onClose();
      onImported();
    } catch {
      setFetchError('Failed to import files');
    } finally {
      setImporting(false);
    }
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

  const handleImportValidated = async () => {
    if (!validatedFile) return;
    setImporting(true);
    try {
      await api.post('/figma/files/import/', { files: [validatedFile] });
      onClose();
      onImported();
    } catch {
      setFetchError('Failed to import file');
    } finally {
      setImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[80vh] glass-strong rounded-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <div>
            <h4 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">Import Figma Files</h4>
            <p className="text-sm text-slate-400">Select files to import to your profile</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-surface-800 text-slate-500 hover:text-white transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {fetchError && (
            <div className="mb-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{fetchError}</div>
          )}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          ) : files.length === 0 && !hasTeams ? (
            <div>
              <div className="text-center py-6">
                <FileText className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-400">Personal account detected</p>
                <p className="text-xs text-slate-600 mt-1">Paste a Figma file URL to import it</p>
              </div>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={pasteUrl}
                  onChange={(e) => { setPasteUrl(e.target.value); setValidatedFile(null); setPasteError(''); }}
                  placeholder="https://www.figma.com/file/..."
                  className="flex-1 bg-surface-900 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500/50 transition-colors"
                  onKeyDown={(e) => { if (e.key === 'Enter' && pasteUrl.trim()) handleValidateUrl(); }}
                />
                <button
                  onClick={handleValidateUrl}
                  disabled={!pasteUrl.trim() || validatingUrl}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white font-medium rounded-xl hover:bg-brand-400 transition-all disabled:opacity-50 text-sm shrink-0"
                >
                  {validatingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link className="w-4 h-4" />}
                  {validatingUrl ? '...' : 'Add'}
                </button>
              </div>
              {pasteError && <p className="text-xs text-red-400 mb-3">{pasteError}</p>}
              {validatedFile && (
                <div className="flex items-center gap-3 p-3 rounded-xl border border-green-500/20 bg-green-500/10">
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
                  <button
                    onClick={handleImportValidated}
                    disabled={importing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500 text-white text-xs font-medium hover:bg-brand-400 transition-all disabled:opacity-50"
                  >
                    {importing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    {importing ? '...' : 'Import'}
                  </button>
                </div>
              )}
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400">No Figma files found</p>
              <p className="text-xs text-slate-600 mt-1">Make sure you have files in your Figma account</p>
            </div>
          ) : (
            <div className="space-y-2">
              {files.map((file) => (
                <button
                  key={file.file_key}
                  onClick={() => toggleSelectFile(file.file_key)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                    selectedKeys.has(file.file_key)
                      ? 'bg-brand-500/10 border-brand-500/30'
                      : 'bg-surface-800/50 border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                    selectedKeys.has(file.file_key)
                      ? 'bg-brand-500 border-brand-500'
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
        </div>

        <div className="flex items-center justify-between p-5 border-t border-white/5">
          <p className="text-xs text-slate-500">{selectedKeys.size} file{selectedKeys.size !== 1 ? 's' : ''} selected</p>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-all">
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={selectedKeys.size === 0 || importing}
              className="inline-flex items-center gap-2 px-5 py-2 bg-brand-500 text-white font-medium rounded-xl hover:bg-brand-400 transition-all disabled:opacity-50 text-sm"
            >
              {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {importing ? 'Importing...' : `Import (${selectedKeys.size})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
