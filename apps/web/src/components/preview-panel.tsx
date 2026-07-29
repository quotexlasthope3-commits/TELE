'use client';
import { useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';

export function PreviewPanel({ projectId }: { projectId: string }) {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const width = device === 'mobile' ? '375px' : device === 'tablet' ? '768px' : '100%';

  return (
    <div className="h-full flex flex-col bg-canvas">
      <div className="h-8 border-b border-border-subtle flex items-center justify-end px-4 gap-1 bg-surface">
        <button onClick={() => setDevice('desktop')} className={`p-1 rounded ${device === 'desktop' ? 'text-accent-primary' : 'text-text-muted'}`}>
          <Monitor className="w-4 h-4" />
        </button>
        <button onClick={() => setDevice('tablet')} className={`p-1 rounded ${device === 'tablet' ? 'text-accent-primary' : 'text-text-muted'}`}>
          <Tablet className="w-4 h-4" />
        </button>
        <button onClick={() => setDevice('mobile')} className={`p-1 rounded ${device === 'mobile' ? 'text-accent-primary' : 'text-text-muted'}`}>
          <Smartphone className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 flex justify-center p-4 overflow-auto">
        <div className="h-full border border-border-subtle rounded-card overflow-hidden bg-white" style={{ width, maxWidth: '100%' }}>
          <iframe src={`/api/sandbox/preview/${projectId}`} className="w-full h-full" sandbox="allow-scripts allow-same-origin" />
        </div>
      </div>
    </div>
  );
}
