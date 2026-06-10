import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDangerous = false,
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onCancel}>
      <div className="bg-surface-800 rounded-2xl border border-white/10 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${isDangerous ? 'bg-red-500/10' : 'bg-amber-500/10'}`}>
            <AlertTriangle className={`w-6 h-6 ${isDangerous ? 'text-red-500' : 'text-amber-500'}`} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
          <p className="text-sm text-slate-400 mb-6">{message}</p>
          <div className="flex gap-3">
            <button onClick={onCancel} disabled={isLoading}
              className="flex-1 py-2.5 bg-surface-700 text-slate-300 font-medium rounded-lg hover:bg-surface-600 transition-colors disabled:opacity-50 text-sm">
              {cancelText}
            </button>
            <button onClick={onConfirm} disabled={isLoading}
              className={`flex-1 py-2.5 text-white font-medium rounded-lg transition-colors disabled:opacity-50 text-sm ${isDangerous ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-600 hover:bg-brand-700'}`}>
              {isLoading ? 'Processing...' : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
