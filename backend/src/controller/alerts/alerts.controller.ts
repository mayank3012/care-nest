import { Controller, Get, Req, UseGuards, Post, Param } from '@nestjs/common';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';
import { AlertsService } from 'src/services/alerts/alerts.service';

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  @Get()
  async getAlerts(@Req() req) {
    const userId = req.user.sub;
    return await this.alertsService.getAlertsForUser(userId);
  }

  @Post(':id/seen')
  async markSeen(@Param('id') id: string) {
    return await this.alertsService.markSeen(Number(id));
  }
}
