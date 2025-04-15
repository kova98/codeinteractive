/*
  Warnings:

  - You are about to alter the column `email` on the `Subscription` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.

*/
-- DropIndex
DROP INDEX "Subscription_email_key";

-- AlterTable
ALTER TABLE "Subscription" ALTER COLUMN "email" SET DATA TYPE VARCHAR(255);
