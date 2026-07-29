import { Module } from '@nestjs/common';
import { DeployController } from './deploy.controller';
import { DeployService } from './deploy.service';
import { GithubService } from './github.service';
import { RailwayService } from './railway.service';
import { PrismaService } from '../common/prisma.service';
import { AuthService } from '../auth/auth.service';
import { EncryptionService } from '../common/encryption.service';

@Module({
  controllers: [DeployController],
  providers: [DeployService, GithubService, RailwayService, PrismaService, AuthService, EncryptionService],
})
export class DeployModule {}
