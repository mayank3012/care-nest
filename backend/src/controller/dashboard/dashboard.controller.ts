import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';
import { DashboardService } from 'src/services/dashboard/dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @UseGuards(JwtAuthGuard)
  @Get('logs')
  async getLogs(@Req() req) {
    const userId = req.user?.userId;
    return await this.dashboardService.getUserLogs(userId);
  }
}
