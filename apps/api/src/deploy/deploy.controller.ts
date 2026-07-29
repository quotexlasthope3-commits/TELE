import { Controller, Post, Get, Param, Req } from '@nestjs/common';
import { Request } from 'express';
import { DeployService } from './deploy.service';

@Controller('deploy')
export class DeployController {
  constructor(private deploy: DeployService) {}

  @Post(':projectId')
  async deploy(@Param('projectId') projectId: string, @Req() req: Request) {
    const userId = (req as any).user?.userId;
    return this.deploy.deploy(projectId, userId);
  }
}
