import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService) {}

  async getAlertsForUser(userId: number) {
    return await this.prisma.alerts.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  async markSeen(alertId: number) {
    return await this.prisma.alerts.update({ where: { alertId }, data: { seen: true } });
  }
}
