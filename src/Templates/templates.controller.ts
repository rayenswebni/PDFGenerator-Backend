//templates/templates.controller
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Controller('templates')
@UseGuards(AuthGuard)
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  private getClerkUserId(request: Request): string {
    const payload = (request as any).user as { sub?: string } | undefined;
    const clerkUserId = payload?.sub;
    if (!clerkUserId) {
      throw new UnauthorizedException('Missing user identity in token');
    }
    return clerkUserId;
  }

  @Post()
  create(@Req() req: Request, @Body() dto: CreateTemplateDto) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.create(clerkUserId, dto);
  }

  @Get()
  findAll(@Req() req: Request) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.findAll(clerkUserId);
  }

  @Get(':id')
  findOne(@Req() req: Request, @Param('id') id: string) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.findOne(clerkUserId, id);
  }

  @Patch(':id')
  update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateTemplateDto,
  ) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.update(clerkUserId, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: string) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.remove(clerkUserId, id);
  }
}
