import {
  Controller,
  Post,
  Body,
  Res,
  BadRequestException,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Response } from 'express';
import { PdfService } from './pdf-generator.service';
import { ApiKeyGuard } from '../api-keys/api-keys.guard';
import type { Request } from 'express';

@Controller('pdf')
@UseGuards(ApiKeyGuard)
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Post('generate')
  async generatePdf(
    @Body()
    body: {
      templateId: string;
      data: Record<string, any>;
    },
    @Res() res: Response,
    @Req() req: Request & { clerkUserId?: string },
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

    const pdfStream = await this.pdfService.generatePdfStreamFromTemplate(
      body.templateId,
      req.clerkUserId,
      body.data,
    );

    try {
      // Set headers for inline PDF
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="document.pdf"');

      // ✅ Now this works
      pdfStream.pipe(res);

      // Optional: handle errors during streaming
      pdfStream.on('error', (err) => {
        console.error('PDF stream error:', err);
        res.status(500).end();
      });
    } catch (error) {
      res.status(500).send(error.message);
    }
  }
}

