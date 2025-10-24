import { IsDate, isDateString, IsDateString, IsNumber, isNumber, IsOptional, isString, IsString } from 'class-validator';

export class AppointmentDto {
  @IsNumber()
  @IsOptional()
  id?: number;

  @IsString()
  type: string; // Renamed from 'appointmentType' to match schema

  @IsString()
  name: string;

  @IsString()
  appointmentDate: string; // Changed to string for validation

  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsOptional()
  reminderTime?: string; // Changed to string for validation

  @IsString()
  createdAt: string;

  @IsOptional()
  @IsNumber()
  userId?: number;
}