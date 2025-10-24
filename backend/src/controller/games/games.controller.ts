import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { GamesService } from 'src/services/games/games.service';
import { GamePlayedDto } from 'src/dto/GamePlayedDto';
import { JwtAuthGuard } from 'src/services/jwt.auth.guard';

@Controller('games')
@UseGuards(JwtAuthGuard)
export class GamesController {
    constructor(private readonly gamesService: GamesService) {}

    @Post('played')
    async saveGamePlayed(@Req() req, @Body() gameData: GamePlayedDto) {
        const userId = req.user.sub; // Get user ID from JWT token
        return await this.gamesService.saveGamePlayed(userId, gameData);
    }

    @Get('history')
    async getUserGames(@Req() req, @Query('gameType') gameType?: string) {
        const userId = req.user.sub;
        if (gameType) {
            return await this.gamesService.getUserGamesByType(userId, gameType);
        }
        return await this.gamesService.getUserGames(userId);
    }

    @Get('stats')
    async getGameStats(@Req() req, @Query('gameType') gameType?: string) {
        const userId = req.user.sub;
        return await this.gamesService.getGameStats(userId, gameType);
    }

    @Get(':id')
    async getGame(@Param('id') id: string) {
        return await this.gamesService.getGameById(Number(id));
    }
}
