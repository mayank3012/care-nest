import { Module } from '@nestjs/common';
import { DashboardService } from 'src/services/dashboard/dashboard.service';
import { DashboardController } from 'src/controller/dashboard/dashboard.controller';
import { MedicineRemindersModule } from './medicineReminders.module';
import { AppointmentsModule } from './appointments.module';
import { GamesModule } from './games.module';

@Module({
  imports: [MedicineRemindersModule, AppointmentsModule, GamesModule],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
