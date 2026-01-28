import { Test, TestingModule } from '@nestjs/testing';
import { PdfController } from './pdf-generator.controller';
import { PdfService } from './pdf-generator.service';
import { BadRequestException } from '@nestjs/common';

/**
 * Mock AuthGuard to always allow
 */
jest.mock('../auth/auth.guard', () => ({
  AuthGuard: jest.fn().mockImplementation(() => ({
    canActivate: () => true,
  })),
}));

describe('PdfController', () => {
  let controller: PdfController;

  // Mock response object
  const mockRes = {
    set: jest.fn(),
    end: jest.fn(),
    status: jest.fn().mockReturnThis(),
    send: jest.fn(),
    sendStatus: jest.fn(),
    links: jest.fn(),
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PdfController],
      providers: [PdfService],
    }).compile();

    controller = module.get<PdfController>(PdfController);
  });

  it('should generate PDF from HTML with handlebars', async () => {
    const body = {
      html: `
        <p>user: {{user_name}}</p>
        <p>phone: {{user_phone}}</p>
        <p>test times: {{test_times}}</p>
        <img src="{{img}}">
      `,
      mergefields: [
        { name: 'user_name', type: 'string', required: true },
        { name: 'user_phone', type: 'string', required: false },
        { name: 'test_times', type: 'number', required: false },
        { name: 'img', type: 'image', required: false },
      ],
      data: {
        user_name: 'Ghost',
        user_phone: '+216 12 345 678',
        test_times: 5,
        img: 'https://placehold.co/200x200/png',
      },
    };

    await controller.generatePdf(body, mockRes);

    // Verify response headers were set
    expect(mockRes.set).toHaveBeenCalledWith({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="document.pdf"',
      'Content-Length': expect.any(Number),
    });
    
    // Verify PDF was sent
    expect(mockRes.end).toHaveBeenCalledWith(expect.any(Buffer));
  });

  it('should fail if required field is missing', async () => {
    const body = {
      html: '<p>User: {{user_name}}</p>',
      mergefields: [{ name: 'user_name', type: 'string', required: true }],
      data: {}, // ❌ missing user_name
    };

    await expect(controller.generatePdf(body, mockRes as any)).rejects.toThrow(
      BadRequestException,
    );
  });
});
