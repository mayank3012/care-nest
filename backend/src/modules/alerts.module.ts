import { Module } from '@nestjs/common';
import { AlertsController } from 'src/controller/alerts/alerts.controller';
import { AlertsService } from 'src/services/alerts/alerts.service';

@Module({
  controllers: [AlertsController],
  providers: [AlertsService],
  exports: [AlertsService],
})
export class AlertsModule {}
