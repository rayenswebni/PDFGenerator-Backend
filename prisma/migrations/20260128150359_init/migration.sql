/*
  Warnings:

  - You are about to drop the column `cssContent` on the `template_versions` table. All the data in the column will be lost.
  - You are about to drop the column `cssContent` on the `templates` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `templates` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "templates_slug_idx";

-- DropIndex
DROP INDEX "templates_slug_key";

-- AlterTable
ALTER TABLE "template_versions" DROP COLUMN "cssContent";

-- AlterTable
ALTER TABLE "templates" DROP COLUMN "cssContent",
DROP COLUMN "slug";

-- CreateTable
CREATE TABLE "api_keys" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "usageCount" INTEGER NOT NULL DEFAULT 5,
    "rateLimit" INTEGER,
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "clerkUserId" TEXT NOT NULL,

    CONSTRAINT "api_keys_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "api_keys_key_key" ON "api_keys"("key");

-- CreateIndex
CREATE INDEX "api_keys_clerkUserId_idx" ON "api_keys"("clerkUserId");

-- CreateIndex
CREATE INDEX "api_keys_key_idx" ON "api_keys"("key");
