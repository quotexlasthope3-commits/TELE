import OpenAI from 'openai';
import { ModelRegistry } from './registry';
import { ResponseCache } from './cache';
import { TaskClass, GenerateOptions, GenerateResult, StreamChunk } from './types';

export class NoAvailableModelError extends Error {
  constructor(taskClass: TaskClass) {
    super(`No available models for task class: ${taskClass}`);
    this.name = 'NoAvailableModelError';
  }
}

export class ModelRouter {
  private openai: OpenAI;
  private registry: ModelRegistry;
  private cache: ResponseCache;

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey,
      defaultHeaders: {
        'HTTP-Referer': process.env.APP_URL || 'https://xca.app',
        'X-Title': 'XCA Agent',
      },
    });
    this.registry = new ModelRegistry();
    this.cache = new ResponseCache();
  }

  async generate(
    taskClass: TaskClass,
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
    options: GenerateOptions = {}
  ): Promise<GenerateResult> {
    const promptHash = JSON.stringify(messages);
    const cached = this.cache.get(promptHash, taskClass);
    if (cached) {
      return {
        content: cached,
        modelId: 'cache-hit',
        tokensIn: 0,
        tokensOut: 0,
        latencyMs: 0,
        fallbackDepth: -1,
      };
    }

    const candidates = this.registry.getRankedModels(taskClass);
    let lastError: Error | null = null;

    for (let i = 0; i < candidates.length; i++) {
      const model = candidates[i];
      if (model.cooldownUntil && model.cooldownUntil > new Date()) continue;

      const start = Date.now();
      try {
        const response = await this.openai.chat.completions.create({
          model: model.id,
          messages,
          temperature: options.temperature ?? 0.3,
          max_tokens: options.maxTokens ?? 4096,
          stream: false,
        });

        const content = response.choices[0]?.message?.content || '';
        const latency = Date.now() - start;
        const usage = response.usage;

        this.registry.recordSuccess(model.id, latency);
        this.cache.set(promptHash, taskClass, content);

        return {
          content,
          modelId: model.id,
          tokensIn: usage?.prompt_tokens || 0,
          tokensOut: usage?.completion_tokens || 0,
          latencyMs: latency,
          fallbackDepth: i,
        };
      } catch (err: any) {
        lastError = err;
        if (err.status === 429 || err.code === 'rate_limit_exceeded') {
          this.registry.recordRateLimit(model.id);
        } else {
          this.registry.recordFailure(model.id);
        }
      }
    }

    throw lastError || new NoAvailableModelError(taskClass);
  }

  async *generateStream(
    taskClass: TaskClass,
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
    options: GenerateOptions = {}
  ): AsyncGenerator<StreamChunk> {
    const candidates = this.registry.getRankedModels(taskClass);
    let lastError: Error | null = null;

    for (let i = 0; i < candidates.length; i++) {
      const model = candidates[i];
      if (model.cooldownUntil && model.cooldownUntil > new Date()) continue;

      try {
        const stream = await this.openai.chat.completions.create({
          model: model.id,
          messages,
          temperature: options.temperature ?? 0.3,
          max_tokens: options.maxTokens ?? 4096,
          stream: true,
        });

        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content || '';
          yield { content, done: false, modelId: model.id };
        }

        yield { content: '', done: true, modelId: model.id };
        return;
      } catch (err: any) {
        lastError = err;
        if (err.status === 429) {
          this.registry.recordRateLimit(model.id);
        } else {
          this.registry.recordFailure(model.id);
        }
      }
    }

    yield { content: `Error: ${lastError?.message || 'No models available'}`, done: true };
  }

  getRegistry(): ModelRegistry {
    return this.registry;
  }
}

export { ModelRegistry, ResponseCache };
export * from './types';
