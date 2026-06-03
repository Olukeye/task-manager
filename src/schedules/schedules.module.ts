// src/schedules/schedules.module.ts
import { Module } from '@nestjs/common';
import { SchedulesController } from './schedules.controller';
import { SchedulesService } from './schedules.service';
import { TaskSchedulerService } from './task-scheduler.service';
import { TasksModule } from '../tasks/tasks.module';

@Module({
  imports: [TasksModule],
  controllers: [SchedulesController],
  providers: [SchedulesService, TaskSchedulerService],
})
export class SchedulesModule {}
