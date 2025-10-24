import { Module } from '@nestjs/common';
import { MoodLogsController } from 'src/controller/moodLogs/moodLogs.controller';
import { MoodLogsService } from 'src/services/moodLogs/moodLogs.service';
import { MoodLogsRepository } from 'src/data/moodLogs/moodLogs.repository';

@Module({
    controllers: [MoodLogsController],
    providers: [MoodLogsService, MoodLogsRepository],
    exports: [MoodLogsService]
})
export class MoodLogsModule {}
