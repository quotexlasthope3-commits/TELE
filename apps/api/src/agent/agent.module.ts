import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentGateway } from './agent.gateway';
import { ProjectsService } from '../projects/projects.service';
import { PrismaService } from '../common/prisma.service';
import { ModelRouterModule } from '../model-router/model-router.module';

@Module({
  imports: [ModelRouterModule],
  providers: [AgentService, AgentGateway, ProjectsService, PrismaService],
})
export class AgentModule {}
