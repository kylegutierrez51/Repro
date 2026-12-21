/*
  Warnings:

  - A unique constraint covering the columns `[runNumber]` on the table `ExecutionResult` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[sessionNumber]` on the table `RecordingSession` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "GenerationAttempt" DROP CONSTRAINT "GenerationAttempt_testVersionId_fkey";

-- AlterTable
ALTER TABLE "ExecutionResult" ADD COLUMN     "runNumber" SERIAL NOT NULL,
ALTER COLUMN "assertionFailure" DROP NOT NULL;

-- AlterTable
ALTER TABLE "GenerationAttempt" ALTER COLUMN "testVersionId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "RecordingSession" ADD COLUMN     "sessionNumber" SERIAL NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ExecutionResult_runNumber_key" ON "ExecutionResult"("runNumber");

-- CreateIndex
CREATE INDEX "ExecutionResult_testVersionId_completedAt_idx" ON "ExecutionResult"("testVersionId", "completedAt");

-- CreateIndex
CREATE UNIQUE INDEX "RecordingSession_sessionNumber_key" ON "RecordingSession"("sessionNumber");

-- AddForeignKey
ALTER TABLE "GenerationAttempt" ADD CONSTRAINT "GenerationAttempt_testVersionId_fkey" FOREIGN KEY ("testVersionId") REFERENCES "TestVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
