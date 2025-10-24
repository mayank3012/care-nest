import { Body, Controller, Delete, Get, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AppointmentsService } from 'src/services/appointments/appointments.service';
import { AppointmentDto } from 'src/dto/AppointmentDto';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';
import { AppointmentStatusEnum } from 'src/types/enums';

@Controller('appointments')
@UseGuards(JwtAuthGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post("Add-Appointment")
  async createAppointment(@Req() req, @Body() data: AppointmentDto) {
    console.log("Reached here");
    const userId = req.user.sub; // Get user ID from JWT token
    return await this.appointmentsService.createAppointment(userId, data);
  }

  @Get("Get-Appointments")
  async getAppointments(@Req() req){
    const userId = req.user.sub;
    return await this.appointmentsService.getAppointmentsByUserId(userId);
  }

  @Put("Update-Appointment-Status")
  async updateAppointmentStatus(@Body() data: {appointmentId: number, status: AppointmentStatusEnum} ){
    return await this.appointmentsService.updateAppointmentStatus(data.appointmentId, data.status);
  }

  @Delete("delete-appointment")
  async deleteAppointment(@Body() data: {appointmentId: number} ){
    return await this.appointmentsService.deleteAppointment(data.appointmentId);
  }
}