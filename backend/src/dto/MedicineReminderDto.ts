import { IsBoolean, IsDateString, IsOptional, IsString } from 'class-validator';

export class MedicineReminderDto {
  @IsString()
  medicineName: string;

  @IsString()
  dosage: string;

  @IsString()
  frequency: string; // e.g., "daily", "twice daily"

  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsString()
  instructions?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}