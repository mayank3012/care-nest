import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { MedicineRemindersService } from 'src/services/medicineReminders/medicineReminders.service';
import { MedicineReminderDto } from 'src/dto/MedicineReminderDto';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';

@Controller('medicine-reminders')
@UseGuards(JwtAuthGuard)
export class MedicineRemindersController {
  constructor(private readonly medicineRemindersService: MedicineRemindersService) {}

  @Post()
  async createMedicineReminder(@Req() req, @Body() data: MedicineReminderDto) {
    const userId = req.user.sub; // Get user ID from JWT token
    return await this.medicineRemindersService.createMedicineReminder(userId, data);
  }
}