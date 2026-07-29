import { Module, Global } from '@nestjs/common';
import { ModelRouterService } from './model-router.service';
import { RegistryService } from './registry.service';

@Global()
@Module({
  providers: [ModelRouterService, RegistryService],
  exports: [ModelRouterService],
})
export class ModelRouterModule {}
