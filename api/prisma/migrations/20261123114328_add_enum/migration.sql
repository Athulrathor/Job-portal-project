/*
  Warnings:

  - The values [INTERVIEW_UPDATED] on the enum `NotificationType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "NotificationType_new" AS ENUM ('NEW_APPLICATION', 'APPLICATION_RECEIVED', 'APPLICATION_STATUS_CHANGED', 'APPLICATION_WITHDRAWN', 'INTERVIEW_SCHEDULED', 'INTERVIEW_RESCHEDULED', 'INTERVIEW_CANCELLED', 'INTERVIEW_COMPLETED', 'INTERVIEW_NO_SHOW', 'COMPANY_VERIFIED', 'COMPANY_VERIFICATION_REJECTED', 'COMPANY_SUSPENDED', 'COMPANY_VERIFICATION_REQUESTED', 'NEW_MESSAGE', 'REEL_LIKED', 'REEL_COMMENTED');
ALTER TABLE "Notification" ALTER COLUMN "type" TYPE "NotificationType_new" USING ("type"::text::"NotificationType_new");
ALTER TYPE "NotificationType" RENAME TO "NotificationType_old";
ALTER TYPE "NotificationType_new" RENAME TO "NotificationType";
DROP TYPE "public"."NotificationType_old";
COMMIT;
