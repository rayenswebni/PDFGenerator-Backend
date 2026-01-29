//pdf-generator.service.ts
import { Injectable, NotFoundException, BadRequestException, ForbiddenException,Logger } from '@nestjs/common';
import puppeteer, { Browser } from 'puppeteer';
import Handlebars from 'handlebars';
import { Readable } from 'stream';
import { PrismaService } from '../prisma/prisma.service';
import { Template } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';



@Injectable()
export class PdfService {
  constructor(private prisma: PrismaService) {}
  private readonly logger = new Logger(PdfService.name);
  private browser: Browser;

  private getStorageDir(): string {
    return (
      process.env.PDF_STORAGE_DIR || ''
    );
  }

  private ensureStorageDirExists(): void {
    const dir = this.getStorageDir();
    fs.mkdirSync(dir, { recursive: true });
  }

  private buildPdfFilename(templateId: string): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    return `pdf_${templateId}_${timestamp}.pdf`;
  }


  // fetch template and ownership
  async validateTemplateOwnership(templateId: string, clerkUserId: string){
    const template = await this.prisma.template.findFirst({
      where: { id: templateId, clerkUserId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return  template

  }

  async generatePdfStreamFromTemplate(
    templateId: string,
    clerkUserId: string,
    apiKeyId: string,
    data: Record<string, any>,
  ): Promise<{ stream: Readable; pdfLogId?: string; filename: string; size: number }> {
    const template = await this.validateTemplateOwnership(templateId, clerkUserId);

    const mergeFields = (template.mergeFields as any) as Array<{
      name: string;
      required: boolean;
      type: string;
    }>;

    const validation = this.validateMergeData(mergeFields, data);
    if (!validation.valid) {
      throw new BadRequestException({
        message: 'Missing or invalid merge fields',
        fields: validation.missing,
      });
    }

    const compiledHtml = this.compileTemplate(template, data);

    this.ensureStorageDirExists();
    const filename = this.buildPdfFilename(templateId);
    const filePath = path.join(this.getStorageDir(), filename);

    const pdfBuffer = await this.generatePdfBufferFromHtml(compiledHtml);

    try {
      await fs.promises.writeFile(filePath, pdfBuffer);
    } catch (error) {
      this.logger.error('Failed to write PDF to disk', error);
      throw new BadRequestException('Failed to store PDF on disk');
    }

    let pdfLogId: string | undefined;
    try {
      const created = await this.prisma.pdfLog.create({
        data: {
          templateId,
          apiKeyId,
          clerkUserId,
          data,
          filename,
          filePath,
          size: pdfBuffer.length,
          contentType: 'application/pdf',
        },
      });

      pdfLogId = created.id;
    } catch (error) {
      this.logger.warn('Failed to create PdfLog entry', error);
    }

    return { stream: Readable.from([pdfBuffer]), pdfLogId, filename, size: pdfBuffer.length };
  }


  /**
   * Validate that all required merge fields have data
   */
  validateMergeData(
    mergeFields: Array<{ name: string; required: boolean; type: string }>,
    data: Record<string, any>,
  ): { valid: boolean; missing: string[] } {
    const requiredFields = mergeFields.filter((f) => f.required);
    const missing: string[] = [];

    for (const field of requiredFields) {
      const value = data[field.name];

      // Check if field is missing or empty
      if (value === undefined || value === null || value === '') {
        missing.push(field.name);
        continue;
      }

      // For image fields, validate URL format
      if (field.type === 'image') {
        const urlPattern = /^(https?:\/\/.+|data:image\/.+)/i;
        if (!urlPattern.test(value)) {
          missing.push(`${field.name} (invalid image URL)`);
        }
      }
    }

    return {
      valid: missing.length === 0,
      missing,
    };
  }
 
  /**
   * Compile HTML template with Handlebars and merge data
   */
  
  
  compileTemplate(Template: Template, data: Record<string, any>): string {
  try {

    const template = Handlebars.compile(Template.htmlContent, {
      strict: false,
      noEscape: true, // ✅ IMPORTANT for images & HTML
    });

    return template(data);
  } catch (error) {
    this.logger.error('Template compilation failed', error);
    throw new BadRequestException(
      `Failed to compile template: ${error.message}`,
    );
  }
}



 private async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
    }
  }

  private async generatePdfBufferFromHtml(html: string): Promise<Buffer> {
    await this.initBrowser();
    let page;

    try {
      page = await this.browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      return await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          bottom: '20mm',
          left: '15mm',
          right: '15mm',
        },
      });
    } catch (error) {
      this.logger.error('PDF generation failed', error);
      throw new BadRequestException('Failed to generate PDF');
    } finally {
      if (page) await page.close();
    }
  }

  async streamPdfFromHtml(html: string): Promise<Readable> {
    await this.initBrowser();
    let page;

    try {
      page = await this.browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const webStream = await page.createPDFStream({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          bottom: '20mm',
          left: '15mm',
          right: '15mm',
        },
      });

      // ✅ Convert Web ReadableStream → Node.js Readable
      return Readable.fromWeb(webStream);
    } catch (error) {
      this.logger.error('PDF generation failed', error);
      throw new BadRequestException('Failed to generate PDF');
    } finally {
      if (page) await page.close();
    }
  }

  async getPdfLogForUserOrThrow(id: string, clerkUserId: string) {
    const log = await this.prisma.pdfLog.findUnique({
      where: { id },
    });

    if (!log) {
      throw new NotFoundException('PDF not found');
    }
    if (log.clerkUserId !== clerkUserId) {
      throw new ForbiddenException('You do not have access to this PDF');
    }
    return log;
  }

  async listPdfLogsForUser(clerkUserId: string) {
    return this.prisma.pdfLog.findMany({
      where: { clerkUserId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        filename: true,
        filePath: true,
        size: true,
        contentType: true,
        templateId: true,
        apiKeyId: true,
        createdAt: true,
      },
    });
  }

  async onModuleDestroy() {
    if (this.browser) await this.browser.close();
  }
}