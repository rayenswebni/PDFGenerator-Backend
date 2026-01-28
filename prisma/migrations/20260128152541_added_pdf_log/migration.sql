-- CreateTable
CREATE TABLE "pdf_logs" (
    "id" TEXT NOT NULL,
    "filename" TEXT,
    "data" JSONB NOT NULL,
    "templateId" TEXT NOT NULL,
    "apiKeyId" TEXT NOT NULL,
    "clerkUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pdf_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pdf_logs_clerkUserId_idx" ON "pdf_logs"("clerkUserId");

-- CreateIndex
CREATE INDEX "pdf_logs_apiKeyId_idx" ON "pdf_logs"("apiKeyId");

-- CreateIndex
CREATE INDEX "pdf_logs_templateId_idx" ON "pdf_logs"("templateId");

-- AddForeignKey
ALTER TABLE "pdf_logs" ADD CONSTRAINT "pdf_logs_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pdf_logs" ADD CONSTRAINT "pdf_logs_apiKeyId_fkey" FOREIGN KEY ("apiKeyId") REFERENCES "api_keys"("id") ON DELETE CASCADE ON UPDATE CASCADE;
