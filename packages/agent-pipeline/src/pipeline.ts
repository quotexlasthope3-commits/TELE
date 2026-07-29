import { ModelRouter } from '@xca/model-router';
import { ProjectState, PipelineStageResult } from './types';
import { Planner } from './planner';
import { Scaffolder } from './scaffolder';
import { Coder } from './coder';
import { Fixer } from './fixer';
import { Explainer } from './explainer';
import { CheckpointManager } from './checkpoints';

export type PipelineStage = 'planner' | 'scaffolder' | 'coder' | 'fixer' | 'explainer';

export class AgentPipeline {
  private planner: Planner;
  private scaffolder: Scaffolder;
  private coder: Coder;
  private fixer: Fixer;
  private explainer: Explainer;
  private checkpoints: CheckpointManager;

  constructor(private router: ModelRouter) {
    this.planner = new Planner(router);
    this.scaffolder = new Scaffolder();
    this.coder = new Coder(router);
    this.fixer = new Fixer(router);
    this.explainer = new Explainer(router);
    this.checkpoints = new CheckpointManager();
  }

  async run(
    state: ProjectState,
    userMessage: string,
    onStage: (stage: PipelineStage, messages: string[]) => void
  ): Promise<PipelineStageResult> {
    try {
      // Stage 1: Planner
      onStage('planner', ['Analyzing request…']);
      const planResult = await this.planner.run(state, userMessage);
      onStage('planner', planResult.messages);
      if (!planResult.success) return planResult;
      state = planResult.state;

      // Stage 2: Scaffolder
      onStage('scaffolder', ['Generating file structure…']);
      const scaffoldResult = await this.scaffolder.run(state);
      onStage('scaffolder', scaffoldResult.messages);
      state = scaffoldResult.state;

      // Stage 3: Coder
      onStage('coder', ['Writing implementation…']);
      const codeResult = await this.coder.run(state);
      onStage('coder', codeResult.messages);
      state = codeResult.state;

      // Stage 4: Fixer (simulated build)
      onStage('fixer', ['Running build…']);
      const buildLogs = 'success'; // In real impl, run actual build in sandbox
      const fixResult = await this.fixer.run(state, buildLogs);
      onStage('fixer', fixResult.messages);
      state = fixResult.state;

      // Checkpoint on success
      if (fixResult.success) {
        await this.checkpoints.create(state, `Build: ${userMessage.slice(0, 50)}`);
      }

      // Stage 5: Explainer
      onStage('explainer', ['Summarizing…']);
      const filesTouched = Object.keys(state.fileTree);
      const explainResult = await this.explainer.run(state, filesTouched, fixResult.success);
      onStage('explainer', explainResult.messages);

      return {
        success: fixResult.success,
        state,
        messages: explainResult.messages,
        error: fixResult.error,
      };
    } catch (err: any) {
      return {
        success: false,
        state,
        messages: ['Pipeline error: ' + err.message],
        error: err.message,
      };
    }
  }

  getCheckpoints(): CheckpointManager {
    return this.checkpoints;
  }
}

export * from './types';
export { Planner, Scaffolder, Coder, Fixer, Explainer, CheckpointManager };
