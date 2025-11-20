import { Injectable } from '@nestjs/common';
import { MedicineRemindersRepository } from 'src/data/medicineReminders/medicineReminders.repository';
import { MedicineReminderDto } from 'src/dto/MedicineReminderDto';

@Injectable()
export class MedicineRemindersService {
  constructor(private readonly medicineRemindersRepository: MedicineRemindersRepository) {}

  async createMedicineReminder(userId: number, data: MedicineReminderDto) {
    return await this.medicineRemindersRepository.createMedicineReminder(userId, data);
  }

  async getMedicineRemindersByUserId(userId: number) {
    return await this.medicineRemindersRepository.getMedicineRemindersByUserId(userId);
  }

  async deleteMedicineReminder(id: number) {
    return await this.medicineRemindersRepository.deleteMedicineReminder(id);
  }

  async createEvent(userId: number, medicineId: number, type: 'taken' | 'missed', eventAt?: string, note?: string) {
    return await this.medicineRemindersRepository.createEvent(userId, medicineId, type, eventAt, note);
  }

  async getEventsByMedicineId(medicineId: number, userId: number) {
    return await this.medicineRemindersRepository.getEventsByMedicineId(medicineId, userId);
  }

  async getEventsByUserId(userId: number) {
    return await this.medicineRemindersRepository.getEventsByUserId(userId);
  }

  async markTaken(id: number, userId: number, takenAt?: string) {
    const updated = await this.medicineRemindersRepository.markTaken(id, takenAt);
    await this.medicineRemindersRepository.createEvent(userId, id, 'taken', takenAt);
    return updated;
  }

  async markMissed(id: number, userId: number, missedAt?: string) {
    const updated = await this.medicineRemindersRepository.markMissed(id, missedAt);
    await this.medicineRemindersRepository.createEvent(userId, id, 'missed', missedAt);
    return updated;
  }
}