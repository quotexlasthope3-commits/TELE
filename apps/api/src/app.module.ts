import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { AgentModule } from './agent/agent.module';
import { DeployModule } from './deploy/deploy.module';
import { SandboxModule } from './sandbox/sandbox.module';
import { ModelRouterModule } from './model-router/model-router.module';
import { HealthController } from './common/health.controller';

@Module({
  imports: [
    AuthModule,
    ProjectsModule,
    AgentModule,
    DeployModule,
    SandboxModule,
    ModelRouterModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
