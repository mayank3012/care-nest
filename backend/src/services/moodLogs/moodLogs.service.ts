import { Injectable } from '@nestjs/common';
import { MoodLogsRepository } from 'src/data/moodLogs/moodLogs.repository';
import { MoodLogDto } from 'src/dto/MoodLogDto';

@Injectable()
export class MoodLogsService {
    constructor(private readonly moodLogsRepository: MoodLogsRepository) {}

    async createMoodLog(userId: number, moodLogDto: MoodLogDto) {
        // Validate mood level
        if (moodLogDto.moodLevel < 1 || moodLogDto.moodLevel > 5) {
            throw new Error('Mood level must be between 1 and 5');
        }

        // Validate sleep hours if provided
        if (moodLogDto.sleepHours !== undefined && 
            (moodLogDto.sleepHours < 0 || moodLogDto.sleepHours > 24)) {
            throw new Error('Sleep hours must be between 0 and 24');
        }

        // Validate sleep minutes if provided
        if (moodLogDto.sleepMinutes !== undefined && 
            (moodLogDto.sleepMinutes < 0 || moodLogDto.sleepMinutes > 24)) {
            throw new Error('Sleep minutes must be between 0 and 60');
        }

        return await this.moodLogsRepository.createMoodLog(userId, moodLogDto);
    }

    async getUserMoodLogs(userId: number) {
        return await this.moodLogsRepository.getUserMoodLogs(userId);
    }

    async getMoodLogById(logId: number) {
        return await this.moodLogsRepository.getMoodLogById(logId);
    }
}
