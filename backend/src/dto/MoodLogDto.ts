import { IsInt, IsNumber, IsString, IsOptional, Min, Max } from 'class-validator';

export class MoodLogDto {
  @IsInt()
  @Min(1)
  @Max(5)
  moodLevel: number;

  @IsNumber()
  @Min(0)
  @Max(24)
  sleepHours: number;

  @IsNumber()
  @Min(0)
  @Max(60)
  sleepMinutes: number;

  @IsString()
  @IsOptional()
  feedback: string;
}
