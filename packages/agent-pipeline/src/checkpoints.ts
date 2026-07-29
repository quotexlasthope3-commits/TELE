import { prisma } from '@xca/prisma';
import { ProjectState, CheckpointData } from './types';

export class CheckpointManager {
  async create(state: ProjectState, label: string): Promise<CheckpointData> {
    const checkpoint = await prisma.checkpoint.create({
      data: {
        projectId: state.projectId,
        userId: '', // filled by caller
        label,
        spec: state.spec as any,
        fileTree: state.fileTree as any,
      },
    });

    return {
      id: checkpoint.id,
      projectId: checkpoint.projectId,
      label: checkpoint.label,
      spec: checkpoint.spec as any,
      fileTree: checkpoint.fileTree as any,
      createdAt: checkpoint.createdAt,
    };
  }

  async restore(checkpointId: string): Promise<ProjectState | null> {
    const cp = await prisma.checkpoint.findUnique({ where: { id: checkpointId } });
    if (!cp) return null;

    return {
      projectId: cp.projectId,
      spec: cp.spec as any,
      fileTree: cp.fileTree as any,
      chatHistory: [],
      checkpointId: cp.id,
    };
  }

  async list(projectId: string): Promise<CheckpointData[]> {
    const cps = await prisma.checkpoint.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    return cps.map(cp => ({
      id: cp.id,
      projectId: cp.projectId,
      label: cp.label,
      spec: cp.spec as any,
      fileTree: cp.fileTree as any,
      createdAt: cp.createdAt,
    }));
  }
}
