import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MedicineReminderDto } from 'src/dto/MedicineReminderDto';

@Injectable()
export class MedicineRemindersRepository {
  constructor(private prisma: PrismaService) {}

  async createMedicineReminder(userId: number, data: MedicineReminderDto) {
    const isDaily = data.schedule.type === 'daily';
  const daysOfWeek = isDaily ? undefined : data.schedule.days ?? [];
    const dosesPerDay = data.schedule.dosesPerDay;
    const doseTimes = data.schedule.times;

    return await this.prisma.medicineReminders.create({
      data: {
        userId,
        medicineName: data.medicineName,
        dosage: data.dosage,
  isDaily,
  daysOfWeek,
        dosesPerDay,
        doseTimes,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        notes: data.notes,
        isActive: data.isActive ?? true,
      },
    });
  }

  async getMedicineRemindersByUserId(userId: number) {
    return await this.prisma.medicineReminders.findMany({ where: { userId } });
  }

  async deleteMedicineReminder(id: number) {
    return await this.prisma.medicineReminders.delete({ where: { id } });
  }

  async markTaken(id: number, takenAt?: string) {
    return await this.prisma.medicineReminders.update({
      where: { id },
      data: {
        lastTaken: takenAt ? new Date(takenAt) : new Date(),
      },
    });
  }

  async markMissed(id: number, missedAt?: string) {
    return await this.prisma.medicineReminders.update({
      where: { id },
      data: {
        lastMissed: missedAt ? new Date(missedAt) : new Date(),
        missedCount: { increment: 1 },
      },
    });
  }

  async createEvent(userId: number, medicineId: number, type: 'taken' | 'missed', eventAt?: string, note?: string) {
    return await this.prisma.medicineReminderEvents.create({
      data: {
        userId,
        medicineId,
        type,
        eventAt: eventAt ? new Date(eventAt) : undefined,
        note: note ?? null,
      },
    });
  }

  async getEventsByMedicineId(medicineId: number, userId: number) {
    return await this.prisma.medicineReminderEvents.findMany({
      where: {
        medicineId,
        medicine: { userId },
      },
      orderBy: { eventAt: 'desc' },
    });
  }

  async getEventsByUserId(userId: number) {
    return await this.prisma.medicineReminderEvents.findMany({
      where: {
        userId,
      },
      include: {
        medicine: true,
      },
      orderBy: { eventAt: 'desc' },
    });
  }
}