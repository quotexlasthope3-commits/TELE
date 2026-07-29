import { Controller, Get, Post, Patch, Body, Param, Req } from '@nestjs/common';
import { Request } from 'express';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private projects: ProjectsService) {}

  @Post()
  async create(@Body() body: { name: string; description?: string }, @Req() req: Request) {
    const userId = (req as any).user?.userId;
    return this.projects.create(userId, body);
  }

  @Get()
  async findAll(@Req() req: Request) {
    const userId = (req as any).user?.userId;
    return this.projects.findAll(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const userId = (req as any).user?.userId;
    return this.projects.findOne(id, userId);
  }

  @Patch(':id/files')
  async updateFiles(@Param('id') id: string, @Body('fileTree') fileTree: any, @Req() req: Request) {
    const userId = (req as any).user?.userId;
    return this.projects.updateFiles(id, userId, fileTree);
  }
}
