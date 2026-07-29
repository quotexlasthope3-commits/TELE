import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { ModelRegistry } from '@xca/model-router';

@Injectable()
export class RegistryService {
  private registry: ModelRegistry;

  constructor(private prisma: PrismaService) {
    this.registry = new ModelRegistry();
  }

  getHealth() {
    return this.registry.getAllModels().map(m => ({
      id: m.id,
      name: m.name,
      successRate: m.successRate,
      avgLatencyMs: m.avgLatencyMs,
      failureCount: m.failureCount,
      cooldown: m.cooldownUntil,
    }));
  }
}
