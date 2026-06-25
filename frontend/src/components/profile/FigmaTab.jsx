import { useState, useEffect, useCallback } from 'react';
import { PenTool, Loader2, AlertCircle, X, LogOut, FileText } from 'lucide-react';
import api from '../../services/api';
import { FigmaFileCard } from './figma';
import FigmaProjectForm from '../figma/FigmaProjectForm';
import Modal from '../shared/Modal';

export default function FigmaTab() {
  const [connected, setConnected] = useState(false);
  const [figmaUser, setFigmaUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [importedFiles, setImportedFiles] = useState([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await api.get('/figma/status/');
      setConnected(res.data.connected);
      if (res.data.connected) setFigmaUser(res.data);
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

  useEffect(() => { fetchStatus(); }, [fetchStatus]);
  useEffect(() => { if (connected) fetchImportedFiles(); }, [connected, fetchImportedFiles]);

  useEffect(() => {
    if (!connected) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchImportedFiles();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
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
          <button onClick={() => setError('')} aria-label="Dismiss error" className="ml-auto"><X className="w-4 h-4" /></button>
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
                <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium hover:bg-brand-500/15 transition-all">
                  <FileText className="w-3.5 h-3.5" /> Import
                </button>
                <button onClick={handleDisconnect} className="p-2 rounded-lg bg-surface-800 hover:bg-red-500/10 border border-white/5 hover:border-red-500/30 text-slate-500 hover:text-red-400 transition-all" title="Disconnect Figma">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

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
              <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 px-5 py-2 bg-brand-500/10 border border-brand-500/20 text-brand-400 font-medium rounded-xl hover:bg-brand-500/15 transition-all">
                <FileText className="w-4 h-4" /> Browse Files
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {importedFiles.map((file) => (
                <FigmaFileCard
                  key={file.id}
                  file={file}
                  onTogglePublic={handleTogglePublic}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="">
        <FigmaProjectForm
          onSuccess={() => { setShowModal(false); fetchImportedFiles(); }}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
}
