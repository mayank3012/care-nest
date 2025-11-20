import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { MoodLogsService } from 'src/services/moodLogs/moodLogs.service';
import { MoodLogDto } from 'src/dto/MoodLogDto';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';

@Controller('mood-logs')
@UseGuards(JwtAuthGuard)
export class MoodLogsController {
    constructor(private readonly moodLogsService: MoodLogsService) {}

    @Post("add")
    async createMoodLog(@Req() req, @Body() moodLogDto: MoodLogDto) {
        const userId = req.user.sub; // Get user ID from JWT token
        return await this.moodLogsService.createMoodLog(userId, moodLogDto);
    }

    @Get("list")
    async getUserMoodLogs(@Req() req) {
        const userId = req.user.sub;
        return await this.moodLogsService.getUserMoodLogs(userId);
    }

    @Get(':id')
    async getMoodLog(@Req() req, @Body('logId') logId: number) {
        // TODO: Add authorization check to ensure user can only access their own logs
        return await this.moodLogsService.getMoodLogById(logId);
    }
}
