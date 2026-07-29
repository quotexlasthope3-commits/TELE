'use client';
import { useState } from 'react';
import { useProjects } from '@/hooks/use-project';
import { ProjectCard } from '@/components/project-card';
import { api } from '@/lib/api';
import { Plus, Terminal } from 'lucide-react';

export default function Dashboard() {
  const { projects, loading, refresh } = useProjects();
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    await api('/projects', { method: 'POST', body: JSON.stringify({ name }) });
    setName('');
    refresh();
    setCreating(false);
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border-subtle bg-surface">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="w-6 h-6 text-accent-primary" />
            <h1 className="text-h2 font-semibold text-text-primary tracking-tight">XCA AGENT</h1>
          </div>
          <div className="text-sm text-text-secondary font-mono">v1.0.0</div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-h1 font-semibold text-text-primary mb-2">Projects</h2>
          <p className="text-text-secondary">Describe an app. We build it.</p>
        </div>

        <form onSubmit={createProject} className="mb-8 flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Build me a CRM with client tracking..."
            className="flex-1 bg-surface border border-border-default rounded-button px-4 py-3 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors"
          />
          <button
            type="submit"
            disabled={creating}
            className="bg-accent-primary hover:bg-accent-primary-hover text-white px-6 py-3 rounded-button font-medium transition-colors disabled:opacity-50"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        {loading ? (
          <div className="text-text-muted font-mono text-sm">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="border border-border-subtle rounded-card p-12 text-center">
            <Terminal className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <p className="text-text-secondary">No projects yet. Start one above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
