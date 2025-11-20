import { Body, Controller, Delete, Get, Post, Put, Req, UseGuards, Query } from '@nestjs/common';
import { MedicineRemindersService } from 'src/services/medicineReminders/medicineReminders.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { MedicineReminderDto } from 'src/dto/MedicineReminderDto';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';

@Controller('medicine-reminders')
@UseGuards(JwtAuthGuard)
export class MedicineRemindersController {
  constructor(private readonly medicineRemindersService: MedicineRemindersService, private readonly prisma: PrismaService) {}

  @Post()
  async createMedicineReminder(@Req() req, @Body() data: MedicineReminderDto) {
    const userId = req.user.sub; // Get user ID from JWT token
    return await this.medicineRemindersService.createMedicineReminder(userId, data);
  }

  @Get()
  async getMedicineReminders(@Req() req){
    const userId = req.user.sub;
    return await this.medicineRemindersService.getMedicineRemindersByUserId(userId);
  }

  @Delete('delete-medicine-reminder')
  async deleteMedicineReminder(@Body() data: { medicineId: number }){
    return await this.medicineRemindersService.deleteMedicineReminder(data.medicineId);
  }

  @Put('mark-taken')
  async markTaken(@Req() req, @Body() data: { medicineId: number, takenAt?: string }){
    const userId = req.user.sub;
    return await this.medicineRemindersService.markTaken(data.medicineId, userId, data.takenAt);
  }

  @Put('mark-missed')
  async markMissed(@Req() req, @Body() data: { medicineId: number, missedAt?: string }){
    const userId = req.user.sub;
    return await this.medicineRemindersService.markMissed(data.medicineId, userId, data.missedAt);
  }

  @Post('events')
  async createEvent(@Req() req, @Body() data: { medicineId: number, type: 'taken' | 'missed', eventAt?: string, note?: string }){
    const userId = req.user.sub;
    return await this.medicineRemindersService.createEvent(userId, data.medicineId, data.type, data.eventAt, data.note);
  }

  @Get('events')
  async getEvents(@Req() req, @Query('medicineId') medicineId?: string){
    const userId = req.user.sub;
    const asUserIdQuery = (req.query as any)?.asUserId;
    let targetUserId = userId;

    // allow caregivers to fetch events for their assigned seniors by providing asUserId
    if (asUserIdQuery) {
      const asUserId = Number(asUserIdQuery);
      if (!isNaN(asUserId) && asUserId > 0) {
        // if requester is same as asUserId, allow. Otherwise, verify caregiver relation
        if (asUserId === userId) {
          targetUserId = asUserId;
        } else {
          // check if requester is caregiver of the target senior
          const senior = await this.prisma.users.findUnique({ where: { userId: asUserId } });
          if (senior && senior.caregiverId === userId) {
            targetUserId = asUserId;
          } else {
            // unauthorized to view other user's events
            return [];
          }
        }
      }
    }

    if(!medicineId) return [];
    return await this.medicineRemindersService.getEventsByMedicineId(Number(medicineId), targetUserId);
  }

  @Get('events-by-user')
  async getEventsByUser(@Req() req, @Query('asUserId') asUserIdQuery?: string){
    const userId = req.user.sub;
    let targetUserId = userId;

    // allow caregivers to fetch events for their assigned seniors by providing asUserId
    if (asUserIdQuery) {
      const asUserId = Number(asUserIdQuery);
      if (!isNaN(asUserId) && asUserId > 0) {
        if (asUserId === userId) {
          targetUserId = asUserId;
        } else {
          const senior = await this.prisma.users.findUnique({ where: { userId: asUserId } });
          if (senior && senior.caregiverId === userId) {
            targetUserId = asUserId;
          } else {
            return [];
          }
        }
      }
    }

    return await this.medicineRemindersService.getEventsByUserId(targetUserId);
  }
}