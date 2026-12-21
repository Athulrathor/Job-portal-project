-- CreateEnum
CREATE TYPE "EducationLevel" AS ENUM ('TENTH', 'TWELFTH', 'DIPLOMA', 'BACHELORS', 'MASTERS', 'PHD');

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "educationLevel" "EducationLevel",
ADD COLUMN     "fieldOfStudy" TEXT,
ADD COLUMN     "passingYear" INTEGER;
