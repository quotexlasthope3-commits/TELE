import Link from 'next/link';
import { Project } from '@/types';
import { GitBranch, Globe, MessageSquare } from 'lucide-react';

export function ProjectCard({ project }: { project: Project }) {
  const statusColor =
    project.status === 'ready'
      ? 'bg-accent-success'
      : project.status === 'error'
      ? 'bg-accent-error'
      : 'bg-text-muted';

  const deployStatus = project.deployments?.[0]?.status;
  const deployColor =
    deployStatus === 'success'
      ? 'bg-accent-success'
      : deployStatus === 'failed'
      ? 'bg-accent-error'
      : 'bg-text-muted';

  return (
    <Link
      href={`/workspace/${project.id}`}
      className="block bg-surface border border-border-subtle rounded-card p-5 hover:border-border-default transition-colors group"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-text-primary group-hover:text-accent-primary transition-colors">
          {project.name}
        </h3>
        <div className={`w-2 h-2 rounded-full ${statusColor}`} />
      </div>
      <p className="text-sm text-text-secondary mb-4 line-clamp-2">
        {project.description || 'No description'}
      </p>
      <div className="flex items-center gap-4 text-xs text-text-muted font-mono">
        <span className="flex items-center gap-1">
          <MessageSquare className="w-3 h-3" />
          {project._count?.messages || 0}
        </span>
        {project.repoUrl && (
          <span className="flex items-center gap-1">
            <GitBranch className="w-3 h-3" />
            repo
          </span>
        )}
        {project.deployUrl && (
          <span className="flex items-center gap-1">
            <Globe className="w-3 h-3" />
            live
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className={`w-1.5 h-1.5 rounded-full ${deployColor}`} />
        <span className="text-xs text-text-muted font-mono">
          {project.deployUrl ? 'Deployed' : 'Not published'}
        </span>
      </div>
    </Link>
  );
}
