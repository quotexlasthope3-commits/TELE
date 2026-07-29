import { Injectable } from '@nestjs/common';
import { ModelRouter } from '@xca/model-router';

@Injectable()
export class ModelRouterService extends ModelRouter {
  constructor() {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');
    super(apiKey);
  }
}
