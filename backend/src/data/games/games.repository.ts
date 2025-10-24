import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { GamePlayedDto } from 'src/dto/GamePlayedDto';

@Injectable()
export class GamesRepository {
    constructor(private prisma: PrismaService) {}

    async createGamePlayed(userId: number, gameData: GamePlayedDto) {
        return await this.prisma.gamesPlayed.create({
            data: {
                userId,
                score: gameData.score,
                durationSec: gameData.duration,
                gameType: gameData.gameType,
            }
        });
    }

    async getUserGames(userId: number) {
        return await this.prisma.gamesPlayed.findMany({
            where: { userId },
            orderBy: { playedAt: 'desc' }
        });
    }

    async getGameById(gameId: number) {
        return await this.prisma.gamesPlayed.findUnique({
            where: { gameId }
        });
    }

    async getUserGamesByType(userId: number, gameType: string) {
        return await this.prisma.gamesPlayed.findMany({
            where: {
                userId,
                gameType
            },
            orderBy: { playedAt: 'desc' }
        });
    }
}
