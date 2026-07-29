'use client';
import { useState, useRef, useEffect } from 'react';
import { Message } from '@/types';
import { api } from '@/lib/api';
import { usePipelineStream } from '@/hooks/use-stream';
import { Send, Bot, User, Loader2 } from 'lucide-react';

export function ChatPane({
  projectId,
  messages,
  onMessagesChange,
}: {
  projectId: string;
  messages: Message[];
  onMessagesChange: (m: Message[]) => void;
}) {
  const [input, setInput] = useState('');
  const { isRunning, stage, stageMessages, runPipeline } = usePipelineStream();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, stageMessages]);

  const send = async () => {
    if (!input.trim() || isRunning) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      createdAt: new Date().toISOString(),
    };
    onMessagesChange([...messages, userMsg]);
    setInput('');

    try {
      await runPipeline(projectId, input);
      const updated = await api(`/projects/${projectId}`);
      onMessagesChange(updated.messages || []);
    } catch (err: any) {
      onMessagesChange([
        ...messages,
        userMsg,
        {
          id: Date.now().toString(),
          role: 'agent',
          content: `Error: ${err.message}`,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  };

  return (
    <div className="h-full flex flex-col bg-canvas">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div
              className={`w-6 h-6 rounded-button flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-surface-raised' : 'bg-accent-primary/10'
              }`}
            >
              {msg.role === 'user' ? (
                <User className="w-3.5 h-3.5 text-text-secondary" />
              ) : (
                <Bot className="w-3.5 h-3.5 text-accent-primary" />
              )}
            </div>
            <div
              className={`max-w-[85%] ${
                msg.role === 'user'
                  ? 'bg-surface-raised rounded-chat px-3 py-2 text-text-primary text-sm'
                  : 'text-text-secondary text-sm border-l-2 border-accent-primary pl-3'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>
              {msg.metadata?.files && (
                <div className="mt-2 space-y-1">
                  {msg.metadata.files.map((f: string) => (
                    <div key={f} className="text-xs font-mono text-text-muted bg-surface px-2 py-1 rounded">
                      {f}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isRunning && (
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-button bg-accent-primary/10 flex items-center justify-center shrink-0">
              <Loader2 className="w-3.5 h-3.5 text-accent-primary animate-spin" />
            </div>
            <div className="text-text-muted text-sm border-l-2 border-accent-primary pl-3">
              <div className="font-mono text-xs text-accent-primary mb-1 uppercase tracking-wider">
                {stage}
              </div>
              {stageMessages.slice(-3).map((m, i) => (
                <div key={i} className="text-text-secondary">{m}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border-subtle">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder={isRunning ? 'Building...' : 'Describe what to build...'}
            disabled={isRunning}
            className="flex-1 bg-surface-raised border border-border-default rounded-chat px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors disabled:opacity-50"
          />
          <button
            onClick={send}
            disabled={isRunning || !input.trim()}
            className="bg-accent-primary hover:bg-accent-primary-hover text-white p-2.5 rounded-button transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
