//pdf-generator.service.ts
import { Injectable, NotFoundException, BadRequestException, ForbiddenException,Logger } from '@nestjs/common';
import puppeteer, { Browser } from 'puppeteer';
import Handlebars from 'handlebars';
import { Readable } from 'stream';
import { PrismaService } from '../prisma/prisma.service';
import { Template } from '@prisma/client';

@Injectable()
export class PdfService {
  constructor(private prisma: PrismaService) {}
  private readonly logger = new Logger(PdfService.name);
  private browser: Browser;


  // fetch template and ownership
  async validateTemplateOwnership(templateId: string, clerkUserId: string){
    const template = await this.prisma.template.findUnique({
      where: { id: templateId, clerkUserId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }
    // Validate that template belongs to the user (via API key)
    if (template.clerkUserId !== clerkUserId) {
      throw new ForbiddenException('You do not have access to this template');
    }

    return  template

  }

  async generatePdfStreamFromTemplate(
    templateId: string,
    clerkUserId: string,
    data: Record<string, any>,
  ): Promise<Readable> {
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
    return this.streamPdfFromHtml(compiledHtml);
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

  async onModuleDestroy() {
    if (this.browser) await this.browser.close();
  }
}