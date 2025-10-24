import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { GeminiService } from 'src/services/gemni/gemini.service';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';

@Controller('gemini')
@UseGuards(JwtAuthGuard)
export class GeminiController {
    constructor(private readonly geminiService: GeminiService) {}

    @Get('get-word-recogination-game-round')
    async getWordRecoginationGameRound(@Req() req) {
        console.log("Generating game round...");
        return await this.geminiService.generateGameRound();
    }

}
