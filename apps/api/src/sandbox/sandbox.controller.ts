import { Controller, Get, Param } from '@nestjs/common';
import { SandboxService } from './sandbox.service';

@Controller('sandbox')
export class SandboxController {
  constructor(private sandbox: SandboxService) {}

  @Get('preview/:projectId')
  async getPreview(@Param('projectId') projectId: string) {
    const url = await this.sandbox.getPreviewUrl(projectId);
    return { url };
  }
}
