import { ModelRouter } from '@xca/model-router';
import { ProjectState, PipelineStageResult } from './types';

const CODER_SYSTEM_PROMPT = `You are the Coder for XCA Agent.
You receive a file path, a project spec, and existing file content.
Write complete, production-ready TypeScript/React code for that file.
Use Tailwind CSS for styling. Follow Next.js 14 App Router patterns.
Output ONLY the file content, no markdown fences, no explanations.`;

export class Coder {
  constructor(private router: ModelRouter) {}

  async run(state: ProjectState): Promise<PipelineStageResult> {
    const messages: string[] = [];
    const fileTree = { ...state.fileTree };

    // Order: models → API routes → shared components → pages
    const fileOrder = this.getDependencyOrder(Object.keys(fileTree), state);

    for (const filePath of fileOrder) {
      if (filePath.endsWith('.json') || filePath.endsWith('.css') || filePath.endsWith('.js')) continue;

      const prompt = `File: ${filePath}
Spec: ${JSON.stringify(state.spec)}
Existing content:
${fileTree[filePath] || '// empty'}

Write the complete implementation. Use TypeScript, React, Tailwind CSS.`;

      try {
        const result = await this.router.generate('CODEGEN', [
          { role: 'system', content: CODER_SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ], { temperature: 0.3, maxTokens: 4096 });

        fileTree[filePath] = result.content.replace(/```[a-z]*
?/g, '').trim();
        messages.push(`Writing \`${filePath}\` (${result.modelId}, ${result.latencyMs}ms)`);
      } catch (err: any) {
        messages.push(`Skipped \`${filePath}\` — ${err.message}`);
      }
    }

    return {
      success: true,
      state: { ...state, fileTree },
      messages,
    };
  }

  private getDependencyOrder(files: string[], state: ProjectState): string[] {
    const order: string[] = [];
    // Config files first
    order.push(...files.filter(f => f.endsWith('.json') || f.endsWith('.config.')));
    // API routes
    order.push(...files.filter(f => f.includes('/api/')));
    // Shared components
    order.push(...files.filter(f => f.includes('/components/')));
    // Pages last
    order.push(...files.filter(f => f.includes('/page.')));
    // Anything else
    order.push(...files.filter(f => !order.includes(f)));
    return [...new Set(order)];
  }
}
