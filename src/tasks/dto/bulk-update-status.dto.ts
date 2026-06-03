// src/tasks/dto/bulk-update-status.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsUUID, ArrayMinSize } from 'class-validator';
import { TaskStatus } from '@prisma/client';

export class BulkUpdateStatusDto {
  @ApiProperty({ example: ['uuid-1', 'uuid-2'], type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  ids: string[];

  @ApiProperty({ enum: TaskStatus })
  @IsEnum(TaskStatus)
  status: TaskStatus;
}
