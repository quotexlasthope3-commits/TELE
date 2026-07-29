import crypto from 'crypto';

export class ResponseCache {
  private cache: Map<string, { response: string; createdAt: number }> = new Map();
  private readonly ttlMs: number = 1000 * 60 * 60 * 24; // 24h

  private hash(prompt: string, taskClass: string): string {
    return crypto.createHash('sha256').update(`${taskClass}:${prompt}`).digest('hex');
  }

  get(prompt: string, taskClass: string): string | null {
    const key = this.hash(prompt, taskClass);
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.createdAt > this.ttlMs) {
      this.cache.delete(key);
      return null;
    }
    return entry.response;
  }

  set(prompt: string, taskClass: string, response: string): void {
    const key = this.hash(prompt, taskClass);
    this.cache.set(key, { response, createdAt: Date.now() });
  }

  clear(): void {
    this.cache.clear();
  }
}
