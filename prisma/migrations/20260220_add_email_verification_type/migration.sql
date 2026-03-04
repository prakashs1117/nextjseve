-- CreateEnum
CREATE TYPE "EmailVerificationType" AS ENUM ('REGISTRATION', 'PASSWORD_RESET');

-- AlterTable
ALTER TABLE "EmailVerification" ADD COLUMN "type" "EmailVerificationType" NOT NULL DEFAULT 'REGISTRATION';

-- CreateIndex
CREATE INDEX "EmailVerification_type_idx" ON "EmailVerification"("type");
