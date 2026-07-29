'use client';
import { useState, useCallback } from 'react';
import { getSocket } from '@/lib/socket';

export function usePipelineStream() {
  const [isRunning, setIsRunning] = useState(false);
  const [stage, setStage] = useState<string>('');
  const [stageMessages, setStageMessages] = useState<string[]>([]);

  const runPipeline = useCallback((projectId: string, message: string) => {
    return new Promise<void>((resolve, reject) => {
      const socket = getSocket();
      setIsRunning(true);
      setStage('');
      setStageMessages([]);

      socket.emit('run-pipeline', { projectId, message });

      socket.on('pipeline-start', () => {
        setStage('starting');
      });

      socket.on('pipeline-stage', (data: { stage: string; messages: string[] }) => {
        setStage(data.stage);
        setStageMessages(prev => [...prev, ...data.messages]);
      });

      socket.on('pipeline-complete', () => {
        setIsRunning(false);
        resolve();
      });

      socket.on('pipeline-error', (data: { error: string }) => {
        setIsRunning(false);
        reject(new Error(data.error));
      });
    });
  }, []);

  return { isRunning, stage, stageMessages, runPipeline };
}
