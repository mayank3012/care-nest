import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MedicineReminderDto } from 'src/dto/MedicineReminderDto';

@Injectable()
export class MedicineRemindersRepository {
  constructor(private prisma: PrismaService) {}

  async createMedicineReminder(userId: number, data: MedicineReminderDto) {
    // return await this.prisma.medicineReminders.create({
    // //   data: {
    // //     userId,
    // //     medicineName: data.medicineName,
    // //     dosage: data.dosage,
    // //     frequency: data.frequency as Frequency,
    // //     startDate: new Date(data.startDate),
    // //     endDate: data.endDate ? new Date(data.endDate) : null,
    // //     instructions: data.instructions,
    // //     isActive: data.isActive ?? true,
    // //   },
    // });
  }
}