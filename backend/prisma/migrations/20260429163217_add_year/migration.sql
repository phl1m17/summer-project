/*
  Warnings:

  - Added the required column `year` to the `ChecklistItem` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ChecklistItem" ADD COLUMN     "year" INTEGER NOT NULL;
