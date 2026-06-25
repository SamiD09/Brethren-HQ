import { CheckCircle, X } from 'lucide-react';

export default function SuccessBanner({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 flex items-start gap-3">
      <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
      <p className="text-sm text-emerald-300 flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} aria-label="Dismiss" className="text-emerald-400 hover:text-emerald-300">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
