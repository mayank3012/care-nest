import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

class ScheduleDto {
  @IsIn(['daily', 'selective'])
  type: 'daily' | 'selective';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  days?: string[]; // e.g. ["monday","wednesday"]

  @IsInt()
  @Min(1)
  dosesPerDay: number;

  @IsArray()
  @IsString({ each: true })
  times: string[]; // e.g. ["08:00","20:00"]
}

export class MedicineReminderDto {
  @IsString()
  medicineName: string;

  @IsString()
  dosage: string;

  @ValidateNested()
  @Type(() => ScheduleDto)
  schedule: ScheduleDto;

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}