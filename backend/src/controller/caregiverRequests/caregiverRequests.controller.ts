import { Controller, Get, Post, Req, UseGuards, Param } from '@nestjs/common';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';
import { CaregiverRequestsService } from 'src/services/caregiverRequests/caregiverRequests.service';

@Controller('caregiver-requests')
@UseGuards(JwtAuthGuard)
export class CaregiverRequestsController {
  constructor(private svc: CaregiverRequestsService) {}

  @Get('received')
  async getReceived(@Req() req) {
    const seniorId = req.user.sub;
    return await this.svc.getRequestsForSenior(seniorId);
  }

  @Post(':id/accept')
  async accept(@Req() req, @Param('id') id: string) {
    const seniorId = req.user.sub;
    return await this.svc.acceptRequest(Number(id), seniorId);
  }

  @Post(':id/reject')
  async reject(@Req() req, @Param('id') id: string) {
    const seniorId = req.user.sub;
    return await this.svc.rejectRequest(Number(id), seniorId);
  }
}
