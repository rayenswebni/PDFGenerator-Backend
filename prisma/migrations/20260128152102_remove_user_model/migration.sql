/*
  Warnings:

  - You are about to drop the column `expiresAt` on the `api_keys` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `api_keys` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[clerkUserId]` on the table `api_keys` will be added. If there are existing duplicate values, this will fail.
  - Made the column `rateLimit` on table `api_keys` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "api_keys" DROP COLUMN "expiresAt",
DROP COLUMN "name",
ALTER COLUMN "usageCount" SET DEFAULT 0,
ALTER COLUMN "rateLimit" SET NOT NULL,
ALTER COLUMN "rateLimit" SET DEFAULT 1000;

-- CreateIndex
CREATE UNIQUE INDEX "api_keys_clerkUserId_key" ON "api_keys"("clerkUserId");
