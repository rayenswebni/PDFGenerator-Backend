import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  BadRequestException,
  NotFoundException,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Response } from 'express';
import { PdfService } from './pdf-generator.service';
import { ApiKeyGuard } from '../api-keys/api-keys.guard';
import type { Request } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiSecurity, ApiParam } from '@nestjs/swagger';
import { GeneratePdfDto } from './dto/pdf-generator.dto';
import * as fs from 'fs';



@ApiTags('PDF Generation')
@ApiSecurity('x-api-key')
@Controller('pdf')
@UseGuards(ApiKeyGuard)
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Get()
  @ApiOperation({
    summary: 'List generated PDFs',
    description: 'Returns PDF generation logs for the authenticated user (via API key).',
  })
  @ApiResponse({ status: 200, description: 'List returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized (missing/invalid API key)' })
  async listGeneratedPdfs(
    @Req() req: Request & { clerkUserId?: string },
  ) {
    if (!req.clerkUserId) {
      throw new BadRequestException('Invalid request context');
    }

    return this.pdfService.listPdfLogsForUser(req.clerkUserId);
  }

  @Post('generate')
  @ApiOperation({
    summary: 'Generate a PDF',
    description: 'Renders a template and returns a PDF file as application/pdf.',
  })
  @ApiBody({ type: GeneratePdfDto })
  @ApiResponse({
    status: 201,
    description: 'PDF generated successfully',
    content: {
      'application/pdf': {
        schema: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized (missing/invalid API key)' })
  async generatePdf(
    @Body() body: GeneratePdfDto,
    @Res() res: Response,
    @Req() req: Request & { clerkUserId?: string; apiKey?: { id: string } },
  ) {
    if (!body?.templateId) {
      throw new BadRequestException('templateId is required');
    }
    if (!body?.data || typeof body.data !== 'object') {
      throw new BadRequestException('data is required');
    }
    if (!req.clerkUserId) {
      throw new BadRequestException('Invalid request context');
    }
    if (!req.apiKey?.id) {
      throw new BadRequestException('Invalid request context');
    }

    const { stream, pdfLogId, filename, size } =
      await this.pdfService.generatePdfStreamFromTemplate(
      body.templateId,
      req.clerkUserId,
      req.apiKey.id,
      body.data,
    );

    try {
      // Set headers for inline PDF
      res.status(201);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', size);
      if (pdfLogId) {
        res.setHeader('X-Pdf-Log-Id', pdfLogId);
      }

      stream.on('error', (err) => {
        console.error('PDF stream error:', err);
        if (!res.headersSent) {
          res.status(500);
        }
        res.end();
      });

      res.on('close', () => {
        stream.destroy();
      });

      stream.pipe(res);
    } catch (error) {
      res.status(500).send(error.message);
    }
  }

  @Get(':id/download')
  @ApiOperation({
    summary: 'Download a previously generated PDF',
    description: 'Downloads a PDF that was previously generated and stored on disk.',
  })
  @ApiParam({ name: 'id', description: 'PdfLog id' })
  @ApiResponse({ status: 200, description: 'PDF downloaded successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized (missing/invalid API key)' })
  @ApiResponse({ status: 404, description: 'PDF not found' })
  async downloadPdf(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() req: Request & { clerkUserId?: string },
  ) {
    if (!req.clerkUserId) {
      throw new BadRequestException('Invalid request context');
    }

    const log = await this.pdfService.getPdfLogForUserOrThrow(id, req.clerkUserId);
    if (!log.filePath) {
      throw new NotFoundException('PDF file not available');
    }

    try {
      await fs.promises.access(log.filePath, fs.constants.R_OK);
    } catch {
      throw new NotFoundException('PDF file not found on disk');
    }

    return res.download(log.filePath, log.filename || 'document.pdf');
  }
}

