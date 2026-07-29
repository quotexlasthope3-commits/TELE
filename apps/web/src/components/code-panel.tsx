'use client';
import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { FileTree } from 'lucide-react';

export function CodePanel({ fileTree, projectId }: { fileTree: Record<string, string>; projectId: string }) {
  const [selectedFile, setSelectedFile] = useState<string | null>(Object.keys(fileTree)[0] || null);
  const files = Object.keys(fileTree).sort();

  return (
    <div className="h-full flex">
      <div className="w-56 border-r border-border-subtle bg-surface overflow-y-auto">
        <div className="px-3 py-2 text-xs font-mono text-text-muted uppercase tracking-wider flex items-center gap-2">
          <FileTree className="w-3.5 h-3.5" />
          Files
        </div>
        {files.map((path) => (
          <button
            key={path}
            onClick={() => setSelectedFile(path)}
            className={`w-full text-left px-3 py-1.5 text-xs font-mono truncate transition-colors ${
              selectedFile === path
                ? 'bg-accent-primary/10 text-accent-primary'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-raised'
            }`}
          >
            {path}
          </button>
        ))}
      </div>
      <div className="flex-1 min-w-0">
        {selectedFile ? (
          <Editor
            height="100%"
            language={selectedFile.endsWith('.tsx') || selectedFile.endsWith('.ts') ? 'typescript' : 'javascript'}
            value={fileTree[selectedFile] || ''}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: 'JetBrains Mono, monospace',
              readOnly: true,
              scrollBeyondLastLine: false,
            }}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-text-muted text-sm">
            Select a file to view
          </div>
        )}
      </div>
    </div>
  );
}
