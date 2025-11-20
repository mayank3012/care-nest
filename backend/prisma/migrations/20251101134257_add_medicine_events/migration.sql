-- CreateEnum
CREATE TYPE "MedicineEventType" AS ENUM ('taken', 'missed');

-- AlterTable
ALTER TABLE "MedicineReminders" ADD COLUMN     "lastMissed" TIMESTAMP(3),
ADD COLUMN     "lastTaken" TIMESTAMP(3),
ADD COLUMN     "missedCount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MedicineReminderEvents" (
    "eventId" SERIAL NOT NULL,
    "medicineId" INTEGER NOT NULL,
    "type" "MedicineEventType" NOT NULL,
    "eventAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" TEXT,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MedicineReminderEvents_pkey" PRIMARY KEY ("eventId")
);

-- AddForeignKey
ALTER TABLE "MedicineReminderEvents" ADD CONSTRAINT "MedicineReminderEvents_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "MedicineReminders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicineReminderEvents" ADD CONSTRAINT "MedicineReminderEvents_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;
