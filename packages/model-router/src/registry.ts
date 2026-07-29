import { ModelInfo, TaskClass } from './types';

const FREE_MODELS: Omit<ModelInfo, 'avgLatencyMs' | 'successRate' | 'failureCount'>[] = [
  {
    id: 'meta-llama/llama-3.1-70b-instruct:free',
    name: 'Llama 3.1 70B',
    contextLength: 128000,
    supportsTools: true,
    supportsVision: false,
    tags: ['PLANNING', 'CODEGEN', 'BUGFIX', 'SUMMARIZE'],
  },
  {
    id: 'qwen/qwen-2-72b-instruct:free',
    name: 'Qwen2 72B',
    contextLength: 128000,
    supportsTools: true,
    supportsVision: false,
    tags: ['CODEGEN', 'BUGFIX', 'CHAT_REPLY'],
  },
  {
    id: 'google/gemini-flash-1.5:free',
    name: 'Gemini Flash 1.5',
    contextLength: 1000000,
    supportsTools: true,
    supportsVision: true,
    tags: ['PLANNING', 'CODEGEN', 'UI_DESIGN', 'SUMMARIZE', 'CHAT_REPLY'],
  },
  {
    id: 'deepseek/deepseek-chat:free',
    name: 'DeepSeek V2.5',
    contextLength: 64000,
    supportsTools: true,
    supportsVision: false,
    tags: ['CODEGEN', 'BUGFIX', 'PLANNING'],
  },
  {
    id: 'mistralai/mistral-7b-instruct:free',
    name: 'Mistral 7B',
    contextLength: 32000,
    supportsTools: false,
    supportsVision: false,
    tags: ['CHAT_REPLY', 'SUMMARIZE'],
  },
  {
    id: 'nousresearch/hermes-3-llama-3.1-405b:free',
    name: 'Hermes 3 Llama 405B',
    contextLength: 128000,
    supportsTools: true,
    supportsVision: false,
    tags: ['PLANNING', 'CODEGEN', 'BUGFIX'],
  },
];

export class ModelRegistry {
  private models: Map<string, ModelInfo> = new Map();
  private taskRankings: Map<TaskClass, string[]> = new Map();

  constructor() {
    this.refreshFromStatic();
  }

  private refreshFromStatic() {
    for (const m of FREE_MODELS) {
      this.models.set(m.id, {
        ...m,
        avgLatencyMs: 0,
        successRate: 1.0,
        failureCount: 0,
      });
    }
    this.rebuildRankings();
  }

  private rebuildRankings() {
    const taskClasses: TaskClass[] = ['PLANNING', 'CODEGEN', 'UI_DESIGN', 'BUGFIX', 'CHAT_REPLY', 'SUMMARIZE'];
    for (const tc of taskClasses) {
      const ranked = Array.from(this.models.values())
        .filter(m => m.tags.includes(tc))
        .sort((a, b) => {
          if (a.cooldownUntil && b.cooldownUntil) return a.cooldownUntil.getTime() - b.cooldownUntil.getTime();
          if (a.cooldownUntil) return 1;
          if (b.cooldownUntil) return -1;
          return b.successRate - a.successRate || a.avgLatencyMs - b.avgLatencyMs;
        })
        .map(m => m.id);
      this.taskRankings.set(tc, ranked);
    }
  }

  getRankedModels(taskClass: TaskClass): ModelInfo[] {
    this.rebuildRankings();
    const ids = this.taskRankings.get(taskClass) || [];
    return ids.map(id => this.models.get(id)!).filter(Boolean);
  }

  getModel(id: string): ModelInfo | undefined {
    return this.models.get(id);
  }

  recordSuccess(id: string, latencyMs: number) {
    const m = this.models.get(id);
    if (!m) return;
    m.avgLatencyMs = m.avgLatencyMs === 0 ? latencyMs : Math.round(m.avgLatencyMs * 0.8 + latencyMs * 0.2);
    m.successRate = Math.min(1.0, m.successRate * 0.9 + 0.1);
    m.failureCount = 0;
    m.lastFailedAt = undefined;
  }

  recordRateLimit(id: string) {
    const m = this.models.get(id);
    if (!m) return;
    const backoff = Math.min(300000, 30000 * Math.pow(2, m.failureCount));
    m.rateLimitedAt = new Date();
    m.cooldownUntil = new Date(Date.now() + backoff);
    m.failureCount++;
  }

  recordFailure(id: string) {
    const m = this.models.get(id);
    if (!m) return;
    m.lastFailedAt = new Date();
    m.failureCount++;
    m.successRate = Math.max(0, m.successRate * 0.8);
    if (m.failureCount >= 5) {
      m.cooldownUntil = new Date(Date.now() + 600000); // 10min circuit breaker
    }
  }

  getAllModels(): ModelInfo[] {
    return Array.from(this.models.values());
  }
}
