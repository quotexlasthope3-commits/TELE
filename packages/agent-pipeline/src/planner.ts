import { ModelRouter } from '@xca/model-router';
import { ProjectSpec, ProjectState, PipelineStageResult } from './types';

const PLANNER_SYSTEM_PROMPT = `You are the Planner for XCA Agent, an AI app builder.
Turn the user's request into a structured JSON spec.
Output ONLY valid JSON in this exact shape:
{
  "pages": [{"name": "string", "route": "/string", "description": "string", "components": ["string"]}],
  "dataModels": [{"name": "string", "fields": [{"name": "string", "type": "string", "required": boolean, "relation": "string?"}]}],
  "authRequired": boolean,
  "integrations": ["string"],
  "rationale": "string"
}
Rules:
- Use Next.js App Router conventions for routes.
- Keep data models simple but complete.
- If auth is needed, include email/password or OAuth.
- Integrations: Stripe, Supabase, Telegram Bot API, Meta API, etc.
- Rationale should be 1-2 sentences.`;

export class Planner {
  constructor(private router: ModelRouter) {}

  async run(state: ProjectState, userMessage: string): Promise<PipelineStageResult> {
    const messages = [
      { role: 'system' as const, content: PLANNER_SYSTEM_PROMPT },
      { role: 'user' as const, content: `Current spec: ${JSON.stringify(state.spec)}

User request: ${userMessage}` },
    ];

    try {
      const result = await this.router.generate('PLANNING', messages, { temperature: 0.2 });
      const spec: ProjectSpec = JSON.parse(result.content);

      // Validate minimal shape
      if (!spec.pages || !spec.dataModels) {
        throw new Error('Invalid spec shape returned');
      }

      return {
        success: true,
        state: { ...state, spec },
        messages: [
          `Planning: ${spec.pages.length} pages, ${spec.dataModels.length} data models`,
          spec.authRequired ? 'Auth: required' : 'Auth: none',
          spec.integrations.length > 0 ? `Integrations: ${spec.integrations.join(', ')}` : 'No third-party integrations',
        ],
      };
    } catch (err: any) {
      // One retry with correction prompt
      messages.push({ role: 'assistant' as const, content: err.message });
      messages.push({ role: 'user' as const, content: 'Return ONLY valid JSON matching the schema. Fix the error above.' });

      try {
        const retry = await this.router.generate('PLANNING', messages, { temperature: 0.1 });
        const spec: ProjectSpec = JSON.parse(retry.content);
        return {
          success: true,
          state: { ...state, spec },
          messages: [`Planning (retry): ${spec.pages.length} pages, ${spec.dataModels.length} data models`],
        };
      } catch (retryErr: any) {
        return {
          success: false,
          state,
          messages: ['Failed to generate valid plan after retry.'],
          error: retryErr.message,
        };
      }
    }
  }
}
