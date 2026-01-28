import {
  Controller,
  Post,
  Body,
  Res,
  BadRequestException,
} from '@nestjs/common';
import type { Response } from 'express';
import { PdfService } from './pdf-generator.service';



// TODO: Add authentication guard using customers api keys

@Controller('pdf')
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Post('generate')
  async generatePdf(
    @Body()
    body: {
      html: string;
      mergefields: Array<{ name: string; required: boolean; type: string }>;
      data: Record<string, any>;
    },
    @Res() res: Response,
  ) {
    // 1️⃣ Validate merge data
    const validation = this.pdfService.validateMergeData(
      body.mergefields,
      body.data,
    );

    if (!validation.valid) {
      throw new BadRequestException({
        message: 'Missing or invalid merge fields',
        fields: validation.missing,
      });
    }

    // 2️⃣ Compile HTML
    const compiledHtml = this.pdfService.compileTemplate(
      body.html,
      body.data,
    );

    // 3️⃣ Generate PDF
    const pdfStream = await this.pdfService.streamPdfFromHtml(
      compiledHtml,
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

