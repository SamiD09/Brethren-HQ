import { useState, useEffect, useCallback } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../../services/api';
import { TYPE_OPTIONS } from '../../utils/badges';
import ProjectCard from './ProjectCard';
import AddProjectModal from './AddProjectModal';
import EditProjectModal from './EditProjectModal';
import ConfirmationModal from '../shared/ConfirmationModal';

function ProjectSkeleton() {
  return (
    <div className="bg-surface-800/50 border border-white/5 rounded-2xl p-5 animate-pulse">
      <div className="h-4 w-24 bg-white/5 rounded mb-3" />
      <div className="h-5 w-3/4 bg-white/5 rounded mb-2" />
      <div className="h-3 w-full bg-white/5 rounded mb-1" />
      <div className="h-3 w-2/3 bg-white/5 rounded mb-4" />
      <div className="h-3 w-20 bg-white/5 rounded" />
    </div>
  );
}

export default function ProjectsTab({ profileUsername, isOwner }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchProjects = useCallback(async () => {
    try {
      setError('');
      const res = await api.get(`/projects/by_username/?username=${profileUsername}`);
      setProjects(res.data.results || res.data);
    } catch {
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [profileUsername]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const filteredProjects = (Array.isArray(projects) ? projects : [])
    .filter((p) => {
      if (filter === 'public') return p.is_public;
      if (filter === 'private') return !p.is_public;
      return true;
    })
    .filter((p) => sourceFilter === 'all' || p.source === sourceFilter)
    .filter((p) => {
      if (typeFilter === 'all') return true;
      if (typeFilter === 'custom') {
        const standardTypes = TYPE_OPTIONS.map(o => o.value);
        return p.project_type && !standardTypes.includes(p.project_type);
      }
      return p.project_type === typeFilter;
    })
    .filter((p) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.technologies || '').toLowerCase().includes(q) ||
        (p.repo_name || '').toLowerCase().includes(q)
      );
    });

  const handleDelete = (project) => {
    setDeleteTarget(project);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/projects/${deleteTarget.id}/`);
      setDeleteTarget(null);
      fetchProjects();
    } catch {
      setDeleteTarget(null);
      setError('Failed to delete project. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((n) => <ProjectSkeleton key={n} />)}
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl mb-6">
          {error}
        </div>
      )}
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        {isOwner && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brand-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:from-brand-500 hover:to-purple-500 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add New Project
          </button>
        )}
        <div className="flex-1" />
        {isOwner && (
          <div className="flex gap-1 bg-surface-800/50 rounded-lg p-1">
            {['all', 'public', 'private'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize ${
                  filter === f
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search + source filter */}
      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <div className="relative flex-1">
          <input type="text" placeholder="Search projects..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface-800/50 border border-white/5 rounded-xl pl-4 pr-9 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500/50 transition-colors text-sm" />
          {searchTerm && (
            <button type="button" onClick={() => setSearchTerm('')} aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex gap-1 bg-surface-800/30 rounded-xl p-1 shrink-0">
          {[
            { value: 'all', label: 'All' },
            { value: 'github', label: 'GitHub' },
            { value: 'figma', label: 'Figma' },
            { value: 'manual', label: 'Manual' },
          ].map((opt) => (
            <button key={opt.value} type="button" onClick={() => setSourceFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                sourceFilter === opt.value ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
              }`}>
              {opt.label}
            </button>
          ))}
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-surface-800/50 border border-white/5 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-brand-500/50 transition-colors shrink-0"
        >
          <option value="all">All Types</option>
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
          <option value="custom">Custom Type</option>
        </select>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          {searchTerm || sourceFilter !== 'all' || typeFilter !== 'all'
            ? 'No projects match your search.'
            : isOwner
            ? 'No projects yet. Add your first project!'
            : 'No public projects yet.'}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isOwner={isOwner}
              onEdit={setEditingProject}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddProjectModal
          onClose={() => setShowAddModal(false)}
          onCreated={() => {
            setShowAddModal(false);
            fetchProjects();
          }}
        />
      )}

      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onUpdated={() => {
            setEditingProject(null);
            fetchProjects();
          }}
        />
      )}

      <ConfirmationModal
        isOpen={!!deleteTarget}
        title="Delete Project"
        message={`This action cannot be undone. Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
        isDangerous={true}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
