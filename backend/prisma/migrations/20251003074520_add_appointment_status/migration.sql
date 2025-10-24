-- CreateEnum
CREATE TYPE "ApointmentStatus" AS ENUM ('scheduled', 'completed', 'missed');

-- AlterTable
ALTER TABLE "Appointments" ADD COLUMN     "status" "ApointmentStatus" DEFAULT 'scheduled';
