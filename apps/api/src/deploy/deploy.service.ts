import { Injectable } from '@nestjs/common';
import { GithubService } from './github.service';
import { RailwayService } from './railway.service';
import { PrismaService } from '../common/prisma.service';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class DeployService {
  constructor(
    private github: GithubService,
    private railway: RailwayService,
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  async deploy(projectId: string, userId: string) {
    const project = await this.prisma.project.findFirst({ where: { id: projectId, userId } });
    if (!project) throw new Error('Project not found');

    const githubToken = await this.auth.getGithubToken(userId);
    const railwayToken = await this.auth.getRailwayToken(userId);
    if (!githubToken || !railwayToken) {
      throw new Error('GitHub or Railway not connected');
    }

    const user = await this.github.getUser(githubToken);
    const repoName = project.slug;

    // Create repo if first deploy
    if (!project.repoId) {
      const repo = await this.github.createRepo(githubToken, repoName, true);
      await this.prisma.project.update({
        where: { id: projectId },
        data: { repoUrl: repo.html_url, repoId: repo.id.toString() },
      });
    }

    // Push files
    await this.github.pushFiles(githubToken, user.login, repoName, project.fileTree as any, 'Update from XCA Agent');

    // Create Railway project if first deploy
    if (!project.railwayProjectId) {
      const rwProject = await this.railway.createProject(railwayToken, repoName);
      const rwService = await this.railway.createService(railwayToken, rwProject.id, `${user.login}/${repoName}`);

      await this.prisma.project.update({
        where: { id: projectId },
        data: {
          railwayProjectId: rwProject.id,
          railwayServiceId: rwService.id,
        },
      });

      // Set env vars
      const envVars = (project.envVars as any) || { NODE_ENV: 'production' };
      await this.railway.setEnvVars(railwayToken, rwService.id, envVars);
    }

    // Poll for deployment
    const rwServiceId = (await this.prisma.project.findUnique({ where: { id: projectId } }))?.railwayServiceId;
    if (rwServiceId) {
      const deps = await this.railway.getDeployments(railwayToken, rwServiceId);
      const latest = deps[0];
      if (latest?.url) {
        await this.prisma.project.update({
          where: { id: projectId },
          data: { deployUrl: latest.url },
        });
        return { url: latest.url, status: latest.status };
      }
    }

    return { status: 'building' };
  }
}
