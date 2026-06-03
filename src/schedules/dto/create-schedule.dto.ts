// src/schedules/dto/create-schedule.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID,
  IsOptional,
  IsString,
  IsBoolean,
  IsDateString,
  Matches,
} from 'class-validator';

export class CreateScheduleDto {
  @ApiProperty({ example: 'a1b2c3d4-...', description: 'UUID of the task to schedule' })
  @IsUUID()
  taskId: string;

  @ApiPropertyOptional({
    example: '0 9 * * 1',
    description: 'Cron expression (required for recurring). e.g. "0 9 * * 1" = every Monday at 9am',
  })
  @IsOptional()
  @IsString()
  @Matches(/^(\*|[0-9,\-\/]+)\s+(\*|[0-9,\-\/]+)\s+(\*|[0-9,\-\/]+)\s+(\*|[0-9,\-\/]+)\s+(\*|[0-9,\-\/]+)$/, {
    message: 'Invalid cron expression format',
  })
  cronExpression?: string;

  @ApiPropertyOptional({
    example: '2024-12-25T09:00:00.000Z',
    description: 'ISO date for one-time schedule',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional({ default: false, description: 'Is this a recurring schedule?' })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;
}
