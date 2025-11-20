-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('pending', 'accepted', 'rejected');

-- CreateTable
CREATE TABLE "CaregiverRequests" (
    "requestId" SERIAL NOT NULL,
    "requesterId" INTEGER NOT NULL,
    "seniorId" INTEGER NOT NULL,
    "status" "RequestStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CaregiverRequests_pkey" PRIMARY KEY ("requestId")
);

-- AddForeignKey
ALTER TABLE "CaregiverRequests" ADD CONSTRAINT "CaregiverRequests_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "Users"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaregiverRequests" ADD CONSTRAINT "CaregiverRequests_seniorId_fkey" FOREIGN KEY ("seniorId") REFERENCES "Users"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;
