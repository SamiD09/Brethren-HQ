import { FolderGit2, GitBranch, PenTool, Settings } from 'lucide-react';

const tabs = [
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'github', label: 'GitHub', icon: GitBranch },
  { id: 'figma', label: 'Figma', icon: PenTool },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function TabNavigation({ activeTab, onTabChange }) {
  return (
    <div className="flex gap-1 border-b border-white/5 mb-8">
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
  );
}
