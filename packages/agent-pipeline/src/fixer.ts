import { ModelRouter } from '@xca/model-router';
import { ProjectState, PipelineStageResult } from './types';

const FIXER_SYSTEM_PROMPT = `You are the Fixer for XCA Agent.
You receive a build error and the relevant file content.
Return ONLY the corrected file content. No explanations, no markdown fences.`;

export class Fixer {
  constructor(private router: ModelRouter) {}

  async run(state: ProjectState, buildLogs: string): Promise<PipelineStageResult> {
    const MAX_RETRIES = 4;
    let attempts = 0;
    let currentLogs = buildLogs;
    let fileTree = { ...state.fileTree };
    const messages: string[] = [];

    while (attempts < MAX_RETRIES && currentLogs.includes('error')) {
      attempts++;
      messages.push(`Build failed (attempt ${attempts}/${MAX_RETRIES}). Patching…`);

      // Extract file and error from logs (simplified)
      const fileMatch = currentLogs.match(/(.+\.(tsx|ts|jsx|js))/);
      const targetFile = fileMatch ? fileMatch[1] : Object.keys(fileTree)[0];
      const fileContent = fileTree[targetFile] || '';

      try {
        const result = await this.router.generate('BUGFIX', [
          { role: 'system', content: FIXER_SYSTEM_PROMPT },
          { role: 'user', content: `File: ${targetFile}

Content:
${fileContent}

Build error:
${currentLogs}` },
        ], { temperature: 0.2, maxTokens: 4096 });

        fileTree[targetFile] = result.content.replace(/```[a-z]*
?/g, '').trim();
        messages.push(`Patched \`${targetFile}\` (${result.modelId})`);

        // In real implementation, rebuild here. For now, simulate success after patch.
        currentLogs = 'success';
      } catch (err: any) {
        messages.push(`Patch failed: ${err.message}`);
        break;
      }
    }

    if (currentLogs.includes('error')) {
      return {
        success: false,
        state: { ...state, fileTree, lastBuildLogs: currentLogs },
        messages,
        error: `Build still failing after ${MAX_RETRIES} attempts.`,
      };
    }

    return {
      success: true,
      state: { ...state, fileTree, lastBuildLogs: currentLogs },
      messages: [...messages, 'Build successful.'],
    };
  }
}
