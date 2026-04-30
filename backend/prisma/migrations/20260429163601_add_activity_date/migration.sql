/*
  Warnings:

  - You are about to drop the column `completedDate` on the `ChecklistItem` table. All the data in the column will be lost.
  - You are about to drop the column `uploadedAt` on the `Photo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ChecklistItem" DROP COLUMN "completedDate",
ADD COLUMN     "activityDate" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Photo" DROP COLUMN "uploadedAt";
