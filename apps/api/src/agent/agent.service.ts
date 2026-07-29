import { Injectable } from '@nestjs/common';
import { AgentPipeline, ProjectState } from '@xca/agent-pipeline';
import { ModelRouter } from '@xca/model-router';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class AgentService {
  private pipelines: Map<string, AgentPipeline> = new Map();

  constructor(
    private modelRouter: ModelRouter,
    private projects: ProjectsService,
  ) {}

  async runPipeline(
    projectId: string,
    userMessage: string,
    onProgress: (stage: string, messages: string[]) => void
  ) {
    const project = await this.projects.findOne(projectId, '');
    if (!project) throw new Error('Project not found');

    const state: ProjectState = {
      projectId,
      spec: project.spec as any,
      fileTree: (project.fileTree as any) || {},
      chatHistory: project.messages.map(m => ({ role: m.role, content: m.content })),
    };

    const pipeline = new AgentPipeline(this.modelRouter);
    this.pipelines.set(projectId, pipeline);

    // Add user message
    await this.projects.addMessage(projectId, 'user', userMessage);

    const result = await pipeline.run(state, userMessage, (stage, messages) => {
      onProgress(stage, messages);
    });

    // Save result
    if (result.state.fileTree) {
      await this.projects.updateFiles(projectId, '', result.state.fileTree);
    }
    if (result.state.spec) {
      await this.projects.updateSpec(projectId, '', result.state.spec);
    }

    await this.projects.addMessage(projectId, 'agent', result.messages.join('
'), {
      stage: 'complete',
      files: Object.keys(result.state.fileTree),
      error: result.error,
    });

    await this.projects.updateStatus(projectId, '', result.success ? 'ready' : 'error');

    this.pipelines.delete(projectId);
    return result;
  }
}
