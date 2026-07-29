'use client';
import { useParams } from 'next/navigation';
import { useProject } from '@/hooks/use-project';
import { ChatPane } from '@/components/chat-pane';
import { WorkspaceTabs } from '@/components/workspace-tabs';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function WorkspacePage() {
  const { projectId } = useParams();
  const { project, messages, loading, setMessages } = useProject(projectId as string);

  if (loading) {
    return (
      <div className="h-screen bg-canvas flex items-center justify-center">
        <div className="text-text-muted font-mono text-sm">Loading workspace...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="h-screen bg-canvas flex items-center justify-center">
        <div className="text-accent-error font-mono text-sm">Project not found</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-canvas flex flex-col">
      <header className="h-14 border-b border-border-subtle bg-surface flex items-center px-4 gap-4 shrink-0">
        <Link href="/" className="text-text-muted hover:text-text-primary transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-semibold text-text-primary truncate">{project.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-1 rounded-button text-xs font-mono ${
              project.status === 'ready'
                ? 'bg-accent-success/10 text-accent-success'
                : project.status === 'error'
                ? 'bg-accent-error/10 text-accent-error'
                : 'bg-text-muted/10 text-text-muted'
            }`}
          >
            {project.status}
          </span>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-[380px] border-r border-border-subtle shrink-0">
          <ChatPane
            projectId={project.id}
            messages={messages}
            onMessagesChange={setMessages}
          />
        </div>
        <div className="flex-1 min-w-0">
          <WorkspaceTabs projectId={project.id} fileTree={(project as any).fileTree || {}} />
        </div>
      </div>
    </div>
  );
}
