import { Injectable } from '@nestjs/common';
import { GamesRepository } from 'src/data/games/games.repository';
import { GamePlayedDto } from 'src/dto/GamePlayedDto';

@Injectable()
export class GamesService {
    constructor(private readonly gamesRepository: GamesRepository) {}

    async saveGamePlayed(userId: number, gameData: GamePlayedDto) {
        // Validate game data
        if (gameData.score < 0) {
            throw new Error('Score cannot be negative');
        }

        if (gameData.duration < 0) {
            throw new Error('Duration cannot be negative');
        }

        return await this.gamesRepository.createGamePlayed(userId, gameData);
    }

    async getUserGames(userId: number) {
        return await this.gamesRepository.getUserGames(userId);
    }

    async getGameById(gameId: number) {
        return await this.gamesRepository.getGameById(gameId);
    }

    async getUserGamesByType(userId: number, gameType: string) {
        return await this.gamesRepository.getUserGamesByType(userId, gameType);
    }

    async getGameStats(userId: number, gameType?: string) {
        let games;
        if (gameType) {
            games = await this.gamesRepository.getUserGamesByType(userId, gameType);
        } else {
            games = await this.gamesRepository.getUserGames(userId);
        }

        if (!games.length) {
            return {
                totalGames: 0,
                averageScore: 0,
                highestScore: 0,
                totalPlayTime: 0
            };
        }

        const stats = {
            totalGames: games.length,
            averageScore: Math.round(games.reduce((acc, game) => acc + game.score, 0) / games.length),
            highestScore: Math.max(...games.map(game => game.score)),
            totalPlayTime: games.reduce((acc, game) => acc + game.duration, 0)
        };

        return stats;
    }
}
