import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MoodLogDto } from 'src/dto/MoodLogDto';

@Injectable()
export class MoodLogsRepository {
    constructor(private prisma: PrismaService) {}

    async createMoodLog(userId: number, data: MoodLogDto) {
        return await this.prisma.moodLogs.create({
            data: {
                userId,
                moodLevel: data.moodLevel,
                sleepHours: data.sleepHours,
                sleepMinutes: data.sleepMinutes,
                feedback: data.feedback
            }
        });
    }

    async getUserMoodLogs(userId: number) {
        return await this.prisma.moodLogs.findMany({
            where: { userId },
            orderBy: { logDate: 'desc' }
        });
    }

    async getMoodLogById(logId: number) {
        return await this.prisma.moodLogs.findUnique({
            where: { logId }
        });
    }
}
