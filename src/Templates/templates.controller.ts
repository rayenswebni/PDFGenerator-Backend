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
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Templates')
@ApiBearerAuth()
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
  @ApiOperation({ summary: 'Create a template' })
  @ApiResponse({ status: 201, description: 'Template created' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Req() req: Request, @Body() dto: CreateTemplateDto) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.create(clerkUserId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List templates' })
  @ApiResponse({ status: 200, description: 'Templates retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(@Req() req: Request) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.findAll(clerkUserId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get template by id' })
  @ApiParam({ name: 'id', description: 'Template id' })
  @ApiResponse({ status: 200, description: 'Template retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  findOne(@Req() req: Request, @Param('id') id: string) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.findOne(clerkUserId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update template' })
  @ApiParam({ name: 'id', description: 'Template id' })
  @ApiResponse({ status: 200, description: 'Template updated' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateTemplateDto,
  ) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.update(clerkUserId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete template' })
  @ApiParam({ name: 'id', description: 'Template id' })
  @ApiResponse({ status: 200, description: 'Template deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  remove(@Req() req: Request, @Param('id') id: string) {
    const clerkUserId = this.getClerkUserId(req);
    return this.templatesService.remove(clerkUserId, id);
  }
}
