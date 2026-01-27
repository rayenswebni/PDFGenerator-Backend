import { IsString, IsOptional, IsBoolean, IsArray, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

class MergeFieldDto {
  @IsString()
  name: string;

  @IsString()
  label: string;

  @IsString()
  @IsIn(['string', 'number', 'image'])
  type: 'string' | 'number' | 'image';

  @IsBoolean()
  required: boolean;

  @IsOptional()
  @IsString()
  defaultValue?: string;

  @IsOptional()
  @IsString()
  placeholder?: string;

  // Image-specific options
  @IsOptional()
  @IsString()
  maxWidth?: string; // e.g., "200px"

  @IsOptional()
  @IsString()
  maxHeight?: string; // e.g., "150px"
}

export class CreateTemplateDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  htmlContent: string;

  @IsOptional()
  @IsString()
  cssContent?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MergeFieldDto)
  mergeFields?: MergeFieldDto[];

  @IsOptional()
  @IsString()
  pageSize?: string;

  @IsOptional()
  @IsString()
  orientation?: string;

  @IsOptional()
  margins?: any;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsString()
  slug?: string;
}