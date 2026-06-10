import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import api from '../../services/api';
import ProjectCard from './ProjectCard';
import AddProjectModal from './AddProjectModal';
import EditProjectModal from './EditProjectModal';

export default function ProjectsTab({ profileUsername, isOwner }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const fetchProjects = async () => {
    try {
      const res = await api.get(`/projects/by_username/?username=${profileUsername}`);
      setProjects(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [profileUsername]);

  const filteredProjects = (Array.isArray(projects) ? projects : []).filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'public') return p.is_public;
    if (filter === 'private') return !p.is_public;
    return true;
  });

  const handleDelete = async (project) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.delete(`/projects/${project.id}/`);
      fetchProjects();
    } catch (err) {
      console.error('Failed to delete project', err);
    }
  };

  if (loading) {
    return <div className="text-center text-slate-400 py-12">Loading projects...</div>;
  }

  return (
    <div>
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

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          {isOwner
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
    </div>
  );
}
