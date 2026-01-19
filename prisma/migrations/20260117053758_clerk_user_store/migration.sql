/*
  Warnings:

  - You are about to drop the column `userId` on the `templates` table. All the data in the column will be lost.
  - You are about to drop the `users` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `clerkUserId` to the `templates` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "templates" DROP CONSTRAINT "templates_userId_fkey";

-- DropIndex
DROP INDEX "templates_userId_idx";

-- AlterTable
ALTER TABLE "templates" DROP COLUMN "userId",
ADD COLUMN     "clerkUserId" TEXT NOT NULL;

-- DropTable
DROP TABLE "users";

-- CreateIndex
CREATE INDEX "templates_clerkUserId_idx" ON "templates"("clerkUserId");
