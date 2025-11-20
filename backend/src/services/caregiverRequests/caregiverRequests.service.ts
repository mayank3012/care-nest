import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { CaregiverRequestsRepository } from 'src/data/caregiverRequests/caregiverRequests.repository';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CaregiverRequestsService {
  constructor(
    private repo: CaregiverRequestsRepository,
    private prisma: PrismaService,
  ) {}

  async createRequest(requesterId: number, seniorId: number) {
    // create request
    const reqRecord = await this.repo.createRequest(requesterId, seniorId);
    // create an alert for senior
    const requester = await this.prisma.users.findUnique({ where: { userId: requesterId } });
    await this.prisma.alerts.create({ data: { userId: seniorId, type: 'system', message: `${requester?.name || 'A user'} has requested to be your caregiver.` } });
    return reqRecord;
  }

  async getRequestsForSenior(seniorId: number) {
    return await this.repo.getRequestsForSenior(seniorId);
  }

  async acceptRequest(requestId: number, actingSeniorId: number) {
    const req = await this.repo.getRequestById(requestId);
    if (!req) throw new NotFoundException('Request not found');
    if (req.seniorId !== actingSeniorId) throw new ForbiddenException('Not allowed');

    // set caregiver on senior
    await this.prisma.users.update({ where: { userId: actingSeniorId }, data: { caregiverId: req.requesterId } });
    // update request status and get updated record
    const updated = await this.repo.updateStatus(requestId, 'accepted');
    // notify requester
    const seniorUser = await this.prisma.users.findUnique({ where: { userId: actingSeniorId } });
    await this.prisma.alerts.create({ data: { userId: req.requesterId, type: 'system', message: `Your caregiver request has been accepted by ${ seniorUser?.name || 'the senior' }` } });
    return updated;
  }

  async rejectRequest(requestId: number, actingSeniorId: number) {
    const req = await this.repo.getRequestById(requestId);
    if (!req) throw new NotFoundException('Request not found');
    if (req.seniorId !== actingSeniorId) throw new ForbiddenException('Not allowed');

    const updated = await this.repo.updateStatus(requestId, 'rejected');
    const seniorUser = await this.prisma.users.findUnique({ where: { userId: actingSeniorId } });
    await this.prisma.alerts.create({ data: { userId: req.requesterId, type: 'system', message: `Your caregiver request was rejected by ${ seniorUser?.name || 'the senior' }` } });
    return updated;
  }
}
