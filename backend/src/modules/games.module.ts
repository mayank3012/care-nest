import { Module } from '@nestjs/common';
import { GamesController } from 'src/controller/games/games.controller';
import { GamesService } from 'src/services/games/games.service';
import { GamesRepository } from 'src/data/games/games.repository';

@Module({
    controllers: [GamesController],
    providers: [GamesService, GamesRepository],
    exports: [GamesService]
})
export class GamesModule {}
