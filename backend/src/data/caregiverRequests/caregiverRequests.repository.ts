import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CaregiverRequestsRepository {
  constructor(private prisma: PrismaService) {}

  async createRequest(requesterId: number, seniorId: number) {
  return await this.prisma.caregiverRequests.create({
      data: {
        requesterId,
        seniorId,
      },
    });
  }

  async getRequestsForSenior(seniorId: number) {
    console.log('Fetching requests for seniorId:', seniorId);
  return await this.prisma.caregiverRequests.findMany({
      where: { seniorId },
      include: { requester: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getRequestById(requestId: number) {
  return await this.prisma.caregiverRequests.findUnique({ where: { requestId } });
  }

  async updateStatus(requestId: number, status: 'accepted' | 'rejected') {
    return await this.prisma.caregiverRequests.update({
      where: { requestId },
      data: { status },
    });
  }
}
