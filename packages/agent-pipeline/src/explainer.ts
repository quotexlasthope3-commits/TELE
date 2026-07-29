import { ModelRouter } from '@xca/model-router';
import { ProjectState, PipelineStageResult } from './types';

const EXPLAINER_SYSTEM_PROMPT = `You are the Explainer for XCA Agent.
Summarize what was built in 2-3 concise sentences.
Mention key features, any assumptions, and 1-2 suggested next steps.
Be direct and technical. No emojis, no exclamation marks.`;

export class Explainer {
  constructor(private router: ModelRouter) {}

  async run(state: ProjectState, filesTouched: string[], buildSuccess: boolean): Promise<PipelineStageResult> {
    const prompt = `Project: ${state.spec.rationale}
Files touched: ${filesTouched.join(', ')}
Build: ${buildSuccess ? 'success' : 'failed'}
Error: ${state.lastError || 'none'}`;

    try {
      const result = await this.router.generate('SUMMARIZE', [
        { role: 'system', content: EXPLAINER_SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ], { temperature: 0.4, maxTokens: 512 });

      return {
        success: buildSuccess,
        state,
        messages: [result.content],
      };
    } catch (err: any) {
      return {
        success: buildSuccess,
        state,
        messages: buildSuccess 
          ? [`Built ${filesTouched.length} files. Ready for preview.`]
          : [`Build failed. ${state.lastError || 'Unknown error'}`],
      };
    }
  }
}
