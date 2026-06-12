import { useState, useEffect, useCallback } from 'react';
import { PenTool, ExternalLink, Loader2, AlertCircle, Check, X, Eye, EyeOff, Trash2, RefreshCw, ChevronRight, LogOut, FileText, Layers, Users, FolderOpen, Link, Plus } from 'lucide-react';
import api from '../../services/api';

export default function FigmaTab() {
  const [connected, setConnected] = useState(false);
  const [figmaUser, setFigmaUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');

  // Imported files
  const [importedFiles, setImportedFiles] = useState([]);
  const [filesLoading, setFilesLoading] = useState(false);

  // File selector modal
  const [showModal, setShowModal] = useState(false);
  const [availableFiles, setAvailableFiles] = useState([]);
  const [hasTeams, setHasTeams] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState(new Set());
  const [modalLoading, setModalLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  // Paste URL fallback
  const [pasteUrl, setPasteUrl] = useState('');
  const [validatingUrl, setValidatingUrl] = useState(false);
  const [validatedFile, setValidatedFile] = useState(null);
  const [pasteError, setPasteError] = useState('');

  const fetchStatus = useCallback(async () => {
    try {
      const res = await api.get('/figma/status/');
      setConnected(res.data.connected);
      if (res.data.connected) {
        setFigmaUser(res.data);
      }
    } catch {
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchImportedFiles = useCallback(async () => {
    setFilesLoading(true);
    try {
      const res = await api.get('/figma/imported/');
      setImportedFiles(res.data);
    } catch {
      setImportedFiles([]);
    } finally {
      setFilesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (connected) {
      fetchImportedFiles();
    }
  }, [connected, fetchImportedFiles]);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const res = await api.post('/figma/connect/');
      window.location.href = res.data.url;
    } catch {
      setError('Failed to initiate Figma connection');
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await api.post('/figma/disconnect/');
      setConnected(false);
      setFigmaUser(null);
      setImportedFiles([]);
    } catch {
      setError('Failed to disconnect Figma');
    }
  };

  const handleOpenModal = async () => {
    setShowModal(true);
    setModalLoading(true);
    setSelectedKeys(new Set());
    setPasteUrl('');
    setValidatedFile(null);
    setPasteError('');
    try {
      const res = await api.get('/figma/files/');
      const data = res.data;
      setAvailableFiles(data.files || []);
      setHasTeams(data.has_teams || false);
    } catch {
      setError('Failed to fetch Figma files');
      setAvailableFiles([]);
      setHasTeams(false);
    } finally {
      setModalLoading(false);
    }
  };

  const toggleSelectFile = (fileKey) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(fileKey)) {
        next.delete(fileKey);
      } else {
        next.add(fileKey);
      }
      return next;
    });
  };

  const handleImport = async () => {
    if (selectedKeys.size === 0) return;
    setImporting(true);
    try {
      const filesToImport = availableFiles.filter((f) => selectedKeys.has(f.file_key));
      await api.post('/figma/files/import/', { files: filesToImport });
      setShowModal(false);
      setSelectedKeys(new Set());
      await fetchImportedFiles();
    } catch {
      setError('Failed to import files');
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
      setShowModal(false);
      setSelectedKeys(new Set());
      setValidatedFile(null);
      setPasteUrl('');
      await fetchImportedFiles();
    } catch {
      setError('Failed to import file');
    } finally {
      setImporting(false);
    }
  };

  const handleDelete = async (fileId) => {
    try {
      await api.delete(`/figma/imported/${fileId}/`);
      setImportedFiles((prev) => prev.filter((f) => f.id !== fileId));
    } catch {
      setError('Failed to delete file');
    }
  };

  const handleTogglePublic = async (fileId) => {
    try {
      const res = await api.patch(`/figma/imported/${fileId}/toggle/`);
      setImportedFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, is_public: res.data.is_public } : f)));
    } catch {
      setError('Failed to update visibility');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-6 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center">
          <PenTool className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">Figma Designs</h3>
          <p className="text-sm text-slate-400">
            {connected ? `Connected as ${figmaUser?.figma_handle || figmaUser?.figma_email || 'Figma user'}` : 'Import your Figma files'}
          </p>
        </div>
      </div>

      {!connected ? (
        <div className="glass rounded-2xl p-8 md:p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
            <svg viewBox="0 0 38 57" fill="none" className="w-6 h-8">
              <path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z" fill="#1ABCFE"/>
              <path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z" fill="#0ACF83"/>
              <path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z" fill="#FF7262"/>
              <path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z" fill="#F24E1E"/>
              <path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z" fill="#A259FF"/>
            </svg>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Connect Figma</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
            Link your Figma account to import your design files and showcase them on your profile.
          </p>
          <button
            onClick={handleConnect}
            disabled={connecting}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all disabled:opacity-50"
          >
            {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <svg viewBox="0 0 38 57" fill="none" className="w-4 h-5"><path d="M19 28.5c0-5.247 4.253-9.5 9.5-9.5s9.5 4.253 9.5 9.5-4.253 9.5-9.5 9.5S19 33.747 19 28.5z" fill="#1ABCFE"/><path d="M0 47.5c0-5.247 4.253-9.5 9.5-9.5H19v9.5c0 5.247-4.253 9.5-9.5 9.5S0 52.747 0 47.5z" fill="#0ACF83"/><path d="M19 0v19h9.5c5.247 0 9.5-4.253 9.5-9.5S33.747 0 28.5 0H19z" fill="#FF7262"/><path d="M0 9.5C0 4.253 4.253 0 9.5 0H19v19H9.5C4.253 19 0 14.747 0 9.5z" fill="#F24E1E"/><path d="M0 28.5c0-5.247 4.253-9.5 9.5-9.5H19v19H9.5C4.253 38 0 33.747 0 28.5z" fill="#A259FF"/></svg>}
            {connecting ? 'Connecting...' : 'Connect Figma'}
          </button>
        </div>
      ) : (
        <>
          {/* Connected card */}
          <div className="glass rounded-2xl p-5 mb-6">
            <div className="flex items-center gap-4">
              {figmaUser?.figma_avatar ? (
                <img src={figmaUser.figma_avatar} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
                  <PenTool className="w-5 h-5 text-brand-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">{figmaUser?.figma_handle || 'Figma User'}</p>
                {figmaUser?.figma_email && <p className="text-xs text-slate-500 truncate">{figmaUser.figma_email}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={handleOpenModal} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium hover:bg-brand-500/15 transition-all">
                  <FileText className="w-3.5 h-3.5" /> Import
                </button>
                <button onClick={handleDisconnect} className="p-2 rounded-lg bg-surface-800 hover:bg-red-500/10 border border-white/5 hover:border-red-500/30 text-slate-500 hover:text-red-400 transition-all" title="Disconnect Figma">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Imported files */}
          {filesLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          ) : importedFiles.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                <FileText className="w-7 h-7 text-brand-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No Files Imported</h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
                Import your Figma design files to showcase them on your profile.
              </p>
              <button onClick={handleOpenModal} className="inline-flex items-center gap-2 px-5 py-2 bg-brand-500/10 border border-brand-500/20 text-brand-400 font-medium rounded-xl hover:bg-brand-500/15 transition-all">
                <FileText className="w-4 h-4" /> Browse Files
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {importedFiles.map((file) => (
                <div key={file.id} className="glass rounded-2xl overflow-hidden card-hover group">
                  {/* Thumbnail */}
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
                        onClick={() => handleTogglePublic(file.id)}
                        className="p-1.5 rounded-lg bg-black/40 backdrop-blur-sm hover:bg-black/60 transition-all"
                        title={file.is_public ? 'Make private' : 'Make public'}
                      >
                        {file.is_public ? <Eye className="w-3.5 h-3.5 text-green-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                      </button>
                      <button
                        onClick={() => handleDelete(file.id)}
                        className="p-1.5 rounded-lg bg-black/40 backdrop-blur-sm hover:bg-red-500/20 transition-all"
                        title="Remove from profile"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-red-400" />
                      </button>
                    </div>
                  </div>

                  {/* Info */}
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
              ))}
            </div>
          )}
        </>
      )}

      {/* File selector modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-2xl max-h-[80vh] glass-strong rounded-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/5">
              <div>
                <h4 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">Import Figma Files</h4>
                <p className="text-sm text-slate-400">Select files to import to your profile</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-surface-800 text-slate-500 hover:text-white transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {modalLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                </div>
              ) : availableFiles.length === 0 && !hasTeams ? (
                <div>
                  <div className="text-center py-6">
                    <FileText className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                    <p className="text-slate-400">Personal account detected</p>
                    <p className="text-xs text-slate-600 mt-1">
                      Paste a Figma file URL to import it
                    </p>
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
                  {pasteError && (
                    <p className="text-xs text-red-400 mb-3">{pasteError}</p>
                  )}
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
              ) : availableFiles.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-400">No Figma files found</p>
                  <p className="text-xs text-slate-600 mt-1">Make sure you have files in your Figma account</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {availableFiles.map((file) => (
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

            {/* Footer */}
            <div className="flex items-center justify-between p-5 border-t border-white/5">
              <p className="text-xs text-slate-500">{selectedKeys.size} file{selectedKeys.size !== 1 ? 's' : ''} selected</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-all">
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
      )}
    </div>
  );
}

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
