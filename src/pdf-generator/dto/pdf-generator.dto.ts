import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsNotEmpty, IsOptional, IsString, IsIn } from 'class-validator';

export class GeneratePdfDto {
  @ApiProperty({
    example: 'tpl_123',
    description: 'Template identifier to render into a PDF.',
  })
  @IsString()
  @IsNotEmpty()
  templateId: string;

  @ApiProperty({
    example: { name: 'John Doe', amount: 123.45 },
    description: 'Template variables used to render the PDF.',
  })
  @IsObject()
  @IsNotEmpty()
  data: Record<string, any>;

  @ApiPropertyOptional({
    example: 'A4',
    description: 'Page size for the generated PDF.',
  })
  @IsOptional()
  @IsString()
  @IsIn(['A4', 'A3', 'A5', 'Letter', 'Legal'])
  pageSize?: string;

  @ApiPropertyOptional({
    example: 'portrait',
    description: 'Page orientation for the generated PDF.',
  })
  @IsOptional()
  @IsString()
  @IsIn(['portrait', 'landscape'])
  orientation?: string;

  @ApiPropertyOptional({
    example: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
    description: 'Page margins for the generated PDF.',
  })
  @IsOptional()
  @IsObject()
  margins?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
}