import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AppointmentDto } from 'src/dto/AppointmentDto';
import { AppointmentStatusEnum } from 'src/types/enums';

@Injectable()
export class AppointmentsRepository {
  constructor(private prisma: PrismaService) {}

  async createAppointment(userId: number, data: AppointmentDto) {
    return await this.prisma.appointments.create({
      data: {
        userId: userId,
        type: data.type,
        name: data.name,
        appointmentDate: new Date(data.appointmentDate),
        address: data.address || null,
        description: data.description || null,
        reminderTime: data.reminderTime ? new Date(data.reminderTime) : null,
      },
    });
  }

  async getAppointmentsByUserId (userId: number){
    return await this.prisma.appointments.findMany({
      where:{userId}
    })
  }

  async updateAppointmentStatus (id: number, status: AppointmentStatusEnum){
    return await this.prisma.appointments.update({
      where: { id },
      data: { status }
    });
  }

  async deleteAppointment (id: number){
    return await this.prisma.appointments.delete({
      where: { id: id }
    });
  }
}