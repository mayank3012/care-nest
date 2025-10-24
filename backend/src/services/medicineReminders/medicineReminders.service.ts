import { Injectable } from '@nestjs/common';
import { MedicineRemindersRepository } from 'src/data/medicineReminders/medicineReminders.repository';
import { MedicineReminderDto } from 'src/dto/MedicineReminderDto';

@Injectable()
export class MedicineRemindersService {
  constructor(private readonly medicineRemindersRepository: MedicineRemindersRepository) {}

  async createMedicineReminder(userId: number, data: MedicineReminderDto) {
    return await this.medicineRemindersRepository.createMedicineReminder(userId, data);
  }
}