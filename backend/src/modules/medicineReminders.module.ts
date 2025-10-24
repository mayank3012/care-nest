import { Module } from '@nestjs/common';
import { MedicineRemindersController } from 'src/controller/medicineReminders/medicineReminders.controller';
import { MedicineRemindersService } from 'src/services/medicineReminders/medicineReminders.service';
import { MedicineRemindersRepository } from 'src/data/medicineReminders/medicineReminders.repository';

@Module({
  controllers: [MedicineRemindersController],
  providers: [MedicineRemindersService, MedicineRemindersRepository],
  exports: [MedicineRemindersService],
})
export class MedicineRemindersModule {}