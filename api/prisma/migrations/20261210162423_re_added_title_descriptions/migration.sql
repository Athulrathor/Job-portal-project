-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ReelType" ADD VALUE 'INTRODUCTION';
ALTER TYPE "ReelType" ADD VALUE 'PROJECT';
ALTER TYPE "ReelType" ADD VALUE 'CAREER_JOURNEY';
ALTER TYPE "ReelType" ADD VALUE 'COMPANY';
ALTER TYPE "ReelType" ADD VALUE 'CULTURE';
ALTER TYPE "ReelType" ADD VALUE 'ACHIEVEMENT';

-- AlterTable
ALTER TABLE "Reel" ADD COLUMN     "description" TEXT,
ADD COLUMN     "title" VARCHAR(120);

-- CreateIndex
CREATE INDEX "Reel_type_status_createdAt_idx" ON "Reel"("type", "status", "createdAt");
