export class UpdateTemplateDto {
  name?: string;
  description?: string;
  htmlContent?: string;
  cssContent?: string;
  mergeFields?: unknown;
  pageSize?: string;
  orientation?: string;
  margins?: unknown;
  isPublic?: boolean;
  slug?: string;
}
