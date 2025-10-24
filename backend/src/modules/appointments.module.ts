import { Module } from '@nestjs/common';
import { AppointmentsController } from 'src/controller/appointments/appointments.controller';
import { AppointmentsService } from 'src/services/appointments/appointments.service';
import { AppointmentsRepository } from 'src/data/appointments/appointments.repository';

@Module({
  controllers: [AppointmentsController],
  providers: [AppointmentsService, AppointmentsRepository],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}