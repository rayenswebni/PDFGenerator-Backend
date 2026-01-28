import { IsObject, IsNotEmpty, IsOptional, IsString, IsIn } from 'class-validator';

export class GeneratePdfDto {
  @IsObject()
  @IsNotEmpty()
  data: Record<string, any>;

  @IsOptional()
  @IsString()
  @IsIn(['A4', 'A3', 'A5', 'Letter', 'Legal'])
  pageSize?: string;

  @IsOptional()
  @IsString()
  @IsIn(['portrait', 'landscape'])
  orientation?: string;

  @IsOptional()
  @IsObject()
  margins?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
}