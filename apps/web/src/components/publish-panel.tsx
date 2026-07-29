'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { Github, TrainTrack, Check, AlertCircle, Download, ExternalLink } from 'lucide-react';

export function PublishPanel({ projectId }: { projectId: string }) {
  const [deploying, setDeploying] = useState(false);
  const [result, setResult] = useState<any>(null);

  const deploy = async () => {
    setDeploying(true);
    try {
      const res = await api(`/deploy/${projectId}`, { method: 'POST' });
      setResult(res);
    } catch (err: any) {
      setResult({ error: err.message });
    }
    setDeploying(false);
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      <h2 className="text-h2 font-semibold text-text-primary mb-6">Publish</h2>

      <div className="space-y-6 max-w-lg">
        <div className="flex items-center gap-4 p-4 bg-surface rounded-card border border-border-subtle">
          <div className="w-10 h-10 rounded-button bg-surface-raised flex items-center justify-center">
            <Github className="w-5 h-5 text-text-primary" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-medium text-text-primary">GitHub</div>
            <div className="text-xs text-text-muted">Connect to push code</div>
          </div>
          <span className="px-2 py-1 rounded-button text-xs font-mono bg-accent-success/10 text-accent-success flex items-center gap-1">
            <Check className="w-3 h-3" /> Connected
          </span>
        </div>

        <div className="flex items-center gap-4 p-4 bg-surface rounded-card border border-border-subtle">
          <div className="w-10 h-10 rounded-button bg-surface-raised flex items-center justify-center">
            <TrainTrack className="w-5 h-5 text-text-primary" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-medium text-text-primary">Railway</div>
            <div className="text-xs text-text-muted">Connect to deploy</div>
          </div>
          <span className="px-2 py-1 rounded-button text-xs font-mono bg-accent-success/10 text-accent-success flex items-center gap-1">
            <Check className="w-3 h-3" /> Connected
          </span>
        </div>

        <div className="border-t border-border-subtle pt-6">
          <button
            onClick={deploy}
            disabled={deploying}
            className="w-full bg-accent-primary hover:bg-accent-primary-hover text-white py-3 rounded-button font-medium transition-colors disabled:opacity-50"
          >
            {deploying ? 'Deploying...' : 'Deploy to Railway'}
          </button>

          {result?.url && (
            <a href={result.url} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 text-accent-primary hover:text-accent-primary-hover text-sm">
              <ExternalLink className="w-4 h-4" />
              View live app
            </a>
          )}

          {result?.error && (
            <div className="mt-4 p-3 bg-accent-error/10 border border-accent-error/20 rounded-card text-sm text-accent-error flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {result.error}
            </div>
          )}
        </div>

        <div className="border-t border-border-subtle pt-6">
          <button className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
            <Download className="w-4 h-4" />
            Download as ZIP
          </button>
        </div>
      </div>
    </div>
  );
}
