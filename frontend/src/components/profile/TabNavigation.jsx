import { FolderGit2, GitBranch, PenTool, Settings } from 'lucide-react';

const tabs = [
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'github', label: 'GitHub', icon: GitBranch },
  { id: 'figma', label: 'Figma', icon: PenTool },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function TabNavigation({ activeTab, onTabChange }) {
  return (
    <div className="mb-8">
      {/* Mobile: 2×2 grid of pill buttons */}
      <div className="grid grid-cols-4 gap-1.5 sm:hidden">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl text-[10px] font-semibold transition-all ${
                isActive
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                  : 'bg-surface-800/60 text-slate-500 hover:text-slate-300 hover:bg-surface-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="leading-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop/tablet: horizontal underline tabs (original style) */}
      <div className="hidden sm:flex gap-1 border-b border-white/5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all border-b-2 -mb-px ${
                isActive
                  ? 'text-brand-400 border-brand-500'
                  : 'text-slate-500 border-transparent hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
