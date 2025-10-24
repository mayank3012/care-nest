import { Module } from '@nestjs/common';
import { GeminiController } from 'src/controller/gemini/gemini.controller';
import { GeminiService } from 'src/services/gemni/gemini.service';

@Module({
    controllers: [GeminiController],
    providers: [GeminiService],
})
export class GeminiModule {}
