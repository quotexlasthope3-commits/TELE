'use client';
import { useState } from 'react';
import { PreviewPanel } from './preview-panel';
import { CodePanel } from './code-panel';
import { TerminalPanel } from './terminal-panel';
import { PublishPanel } from './publish-panel';
import { Eye, Code2, Terminal, Rocket } from 'lucide-react';

const tabs = [
  { id: 'preview' as const, label: 'Preview', icon: Eye },
  { id: 'code' as const, label: 'Code', icon: Code2 },
  { id: 'terminal' as const, label: 'Terminal', icon: Terminal },
  { id: 'publish' as const, label: 'Publish', icon: Rocket },
];

export function WorkspaceTabs({
  projectId,
  fileTree,
}: {
  projectId: string;
  fileTree: Record<string, string>;
}) {
  const [active, setActive] = useState<'preview' | 'code' | 'terminal' | 'publish'>('preview');

  return (
    <div className="h-full flex flex-col">
      <div className="h-10 border-b border-border-subtle flex items-center px-4 gap-1 bg-surface">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium transition-colors relative ${
                isActive ? 'text-text-primary' : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary" />}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-hidden">
        {active === 'preview' && <PreviewPanel projectId={projectId} />}
        {active === 'code' && <CodePanel fileTree={fileTree} projectId={projectId} />}
        {active === 'terminal' && <TerminalPanel />}
        {active === 'publish' && <PublishPanel projectId={projectId} />}
      </div>
    </div>
  );
}
