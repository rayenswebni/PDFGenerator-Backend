-- AlterTable
ALTER TABLE "pdf_logs" ADD COLUMN     "contentType" TEXT NOT NULL DEFAULT 'application/pdf',
ADD COLUMN     "filePath" TEXT,
ADD COLUMN     "size" INTEGER;
