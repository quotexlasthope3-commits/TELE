import { Injectable } from '@nestjs/common';

@Injectable()
export class SandboxService {
  // WebContainer runs in browser, so server-side sandbox is a proxy
  // In production, this would orchestrate Firecracker/e2b containers

  async getPreviewUrl(projectId: string): Promise<string> {
    // Return a WebContainer preview URL pattern
    // Actual preview runs in user's browser via WebContainer API
    return `https://wc-${projectId}.xca.app`;
  }
}
