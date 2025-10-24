import { IsInt, IsString, Min } from 'class-validator';

export class GamePlayedDto {
  @IsInt()
  @Min(0)
  score: number;

  @IsInt()
  @Min(0)
  duration: number; // in seconds

  @IsString()
  gameType: string; // type of game (memory, puzzle, etc.)
}
