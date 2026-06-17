import { GitBranch, PenTool, FileText } from 'lucide-react';

const sources = [
  { id: 'github', label: 'GitHub repository', icon: GitBranch, desc: 'Import a repo from GitHub' },
  { id: 'figma', label: 'Figma design', icon: PenTool, desc: 'Import a design file from Figma' },
  { id: 'manual', label: 'Manual entry', icon: FileText, desc: 'Enter project details by hand' },
];

export default function ProjectSourcePicker({ onSelect }) {
  return (
    <div>
      <p className="text-sm text-slate-400 mb-5">Choose where this project lives:</p>
      <div className="space-y-2.5">
        {sources.map((s) => {
          const Icon = s.icon;
          const styles = {
            github: {
              hover: 'hover:border-slate-500/50 hover:bg-slate-800/40',
              icon: 'text-slate-300 bg-slate-800 group-hover:bg-slate-700 group-hover:text-white',
            },
            figma: {
              hover: 'hover:border-purple-500/30 hover:bg-purple-500/5',
              icon: 'text-purple-400 bg-purple-500/10 group-hover:bg-purple-500/20',
            },
            manual: {
              hover: 'hover:border-brand-500/30 hover:bg-brand-500/5',
              icon: 'text-brand-400 bg-brand-500/10 group-hover:bg-brand-500/20',
            },
          }[s.id];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(s.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl bg-surface-900/50 border border-white/5 ${styles.hover} transition-all text-left group`}
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0 ${styles.icon}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">{s.label}</p>
                <p className="text-xs text-slate-500">{s.desc}</p>
              </div>
              <span className="text-slate-600 group-hover:text-slate-300 transition-colors">&rsaquo;</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
