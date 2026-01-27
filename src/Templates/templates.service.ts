//templates/templates.service
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Injectable()
export class TemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(clerkUserId: string, dto: CreateTemplateDto) {
    const data = {
      clerkUserId,
      name: dto.name,
      description: dto.description,
      htmlContent: dto.htmlContent,
      cssContent: dto.cssContent,
      mergeFields: dto.mergeFields as Prisma.InputJsonValue | undefined,
      pageSize: dto.pageSize,
      orientation: dto.orientation,
      margins: dto.margins as Prisma.InputJsonValue | undefined,
      isPublic: dto.isPublic,
      slug: dto.slug,
    } as Prisma.TemplateUncheckedCreateInput;

    return this.prisma.template.create({
      data,
    });
  }

  async findAll(clerkUserId: string) {
    const where = { clerkUserId } ;
    return this.prisma.template.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(clerkUserId: string, id: string) {
    const where = { id, clerkUserId } as Prisma.TemplateWhereInput;
    const template = await this.prisma.template.findFirst({
      where,
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return template;
  }

  async update(clerkUserId: string, id: string, dto: UpdateTemplateDto) {
    await this.findOne(clerkUserId, id);

    return this.prisma.template.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        htmlContent: dto.htmlContent,
        cssContent: dto.cssContent,
        mergeFields: dto.mergeFields as Prisma.InputJsonValue | undefined,
        pageSize: dto.pageSize,
        orientation: dto.orientation,
        margins: dto.margins as Prisma.InputJsonValue | undefined,
        isPublic: dto.isPublic,
        slug: dto.slug,
      },
    });
  }

  async remove(clerkUserId: string, id: string) {
    await this.findOne(clerkUserId, id);
    return this.prisma.template.delete({ where: { id } });
  }
}
