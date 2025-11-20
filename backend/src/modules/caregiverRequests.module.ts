import { Module } from '@nestjs/common';
import { CaregiverRequestsController } from 'src/controller/caregiverRequests/caregiverRequests.controller';
import { CaregiverRequestsService } from 'src/services/caregiverRequests/caregiverRequests.service';
import { CaregiverRequestsRepository } from 'src/data/caregiverRequests/caregiverRequests.repository';

@Module({
  controllers: [CaregiverRequestsController],
  providers: [CaregiverRequestsService, CaregiverRequestsRepository],
  exports: [CaregiverRequestsService],
})
export class CaregiverRequestsModule {}
