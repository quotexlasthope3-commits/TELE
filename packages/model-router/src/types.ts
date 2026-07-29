export type TaskClass = 
  | 'PLANNING' 
  | 'CODEGEN' 
  | 'UI_DESIGN' 
  | 'BUGFIX' 
  | 'CHAT_REPLY' 
  | 'SUMMARIZE';

export interface ModelInfo {
  id: string;
  name: string;
  contextLength: number;
  supportsTools: boolean;
  supportsVision: boolean;
  avgLatencyMs: number;
  successRate: number;
  lastRateLimitedAt?: Date;
  lastFailedAt?: Date;
  failureCount: number;
  cooldownUntil?: Date;
  tags: TaskClass[];
}

export interface GenerateOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  systemPrompt?: string;
}

export interface GenerateResult {
  content: string;
  modelId: string;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
  fallbackDepth: number;
}

export interface StreamChunk {
  content: string;
  done: boolean;
  modelId?: string;
}
