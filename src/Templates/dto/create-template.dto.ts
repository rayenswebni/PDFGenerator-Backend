import { IsString, IsOptional, IsBoolean, IsArray, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MergeFieldDto {

  @ApiProperty({example: 'name',description: 'The name of the merge field'})
  @IsString()
  name: string;

  @ApiProperty({example: 'Name',description: 'The label of the merge field'})
  @IsString()
  label: string;

  @ApiProperty({example: 'string',description: 'The type of the merge field'})
  @IsString()
  @IsIn(['string', 'number', 'image'])
  type: 'string' | 'number' | 'image';

  @ApiProperty({example: true,description: 'Whether the merge field is required'})
  @IsBoolean()
  required: boolean;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({example: 'John Doe',description: 'The default value of the merge field'})
  defaultValue?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({example: 'Enter your name',description: 'The placeholder of the merge field'})
  placeholder?: string;

  // Image-specific options
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({example: '200px',description: 'The maximum width of the image'})
  maxWidth?: string; // e.g., "200px"

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({example: '150px',description: 'The maximum height of the image'})
  maxHeight?: string; // e.g., "150px"
}

export class CreateTemplateDto {
  @IsString()
  @ApiProperty({example: 'My Template',description: 'The name of the template'})
  name: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({example: 'A template for generating PDFs',description: 'The description of the template'})
  description?: string;

  @IsString()
  @ApiProperty({example: '<html>...</html>',description: 'The HTML content of the template'})
  htmlContent: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MergeFieldDto)
  @ApiPropertyOptional({
    type: () => [MergeFieldDto],
    description: 'Merge fields that can be used inside the template.',
    isArray: true,
    items: {
      $ref: '#/components/schemas/MergeFieldDto'
    }
  })
  mergeFields?: MergeFieldDto[];

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({example: 'A4',description: 'The page size of the template'})
  pageSize?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({example: 'portrait',description: 'The orientation of the template'})
  orientation?: string;

  @IsOptional()
  @ApiPropertyOptional({example: {top: '10px',right: '10px',bottom: '10px',left: '10px'},description: 'The margins of the template'})
  margins?: any;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({example: false,description: 'Whether the template is public'})
  isPublic?: boolean;
}