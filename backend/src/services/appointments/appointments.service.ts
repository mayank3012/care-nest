import { Injectable } from '@nestjs/common';
import { AppointmentsRepository } from 'src/data/appointments/appointments.repository';
import { AppointmentDto } from 'src/dto/AppointmentDto';
import { AppointmentStatusEnum } from 'src/types/enums';

@Injectable()
export class AppointmentsService {
  constructor(private readonly appointmentsRepository: AppointmentsRepository) {}

  async createAppointment(userId: number, data: AppointmentDto) {
    return await this.appointmentsRepository.createAppointment(userId, data);
  }

  async getAppointmentsByUserId(userId:number){
    return await this.appointmentsRepository.getAppointmentsByUserId(userId);
  }

  async updateAppointmentStatus(id: number, status: AppointmentStatusEnum){
    return await this.appointmentsRepository.updateAppointmentStatus(id, status);
  }

  async deleteAppointment(id: number){
    return await this.appointmentsRepository.deleteAppointment(id);
  }
}