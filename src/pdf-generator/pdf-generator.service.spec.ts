import { PdfService } from './pdf-generator.service';

describe('PdfService (PDF Generation)', () => {
  let service: PdfService;

  beforeEach(() => {
    service = new PdfService();
  });

  it('should generate a valid PDF buffer', async () => {
    const html = `
      <html>
        <body>
          <h1>Hello Ghost</h1>
          <p>This is a test PDF</p>
        </body>
      </html>
    `;

    const pdfBuffer = await service.generatePdfFromHtml(html);

    // 👇 REAL PDF files start with "%PDF"
    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.slice(0, 4).toString()).toBe('%PDF');

    console.log('PDF generated, size:', pdfBuffer.length, 'bytes');
  }, 20000); // puppeteer needs time
});
