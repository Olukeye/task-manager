// src/schedules/task-scheduler.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TaskSchedulerService {
  private readonly logger = new Logger(TaskSchedulerService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Runs every minute — checks for due one-time scheduled tasks and marks them IN_PROGRESS.
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async processOneTimeSchedules() {
    const now = new Date();

    const dueSchedules = await this.prisma.taskSchedule.findMany({
      where: {
        isActive: true,
        isRecurring: false,
        scheduledAt: { lte: now },
        lastRunAt: null, // not yet triggered
      },
      include: { task: true },
    });

    for (const schedule of dueSchedules) {
      try {
        await this.prisma.$transaction([
          this.prisma.task.update({
            where: { id: schedule.taskId },
            data: { status: 'IN_PROGRESS' },
          }),
          this.prisma.taskSchedule.update({
            where: { id: schedule.id },
            data: {
              lastRunAt: now,
              isActive: false, // one-time schedules deactivate after firing
            },
          }),
        ]);

        this.logger.log(
          `✅ One-time schedule fired: Task "${schedule.task.title}" → IN_PROGRESS`,
        );
      } catch (err) {
        this.logger.error(`Failed to process schedule #${schedule.id}:`, err);
      }
    }
  }

  /**
   * Runs every hour — checks for due recurring tasks (simplified; use cron-parser for production).
   */
  @Cron(CronExpression.EVERY_HOUR)
  async processRecurringSchedules() {
    const now = new Date();

    const dueSchedules = await this.prisma.taskSchedule.findMany({
      where: {
        isActive: true,
        isRecurring: true,
        nextRunAt: { lte: now },
      },
      include: { task: true },
    });

    for (const schedule of dueSchedules) {
      try {
        // Reset the task to PENDING for recurring tasks
        const nextRun = new Date(now.getTime() + 60 * 60 * 1000); // +1 hour placeholder

        await this.prisma.$transaction([
          this.prisma.task.update({
            where: { id: schedule.taskId },
            data: { status: 'PENDING' },
          }),
          this.prisma.taskSchedule.update({
            where: { id: schedule.id },
            data: {
              lastRunAt: now,
              nextRunAt: nextRun,
            },
          }),
        ]);

        this.logger.log(
          `🔁 Recurring schedule fired: Task "${schedule.task.title}" reset → PENDING`,
        );
      } catch (err) {
        this.logger.error(`Failed to process recurring schedule #${schedule.id}:`, err);
      }
    }
  }

  /**
   * Runs every day at midnight — marks overdue tasks.
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async markOverdueTasks() {
    const now = new Date();

    const result = await this.prisma.task.updateMany({
      where: {
        dueDate: { lt: now },
        status: { notIn: ['COMPLETED', 'CANCELLED'] },
      },
      data: {}, // You could add an `isOverdue` boolean field; here we just log
    });

    this.logger.log(`⏰ Overdue check: ${result.count} tasks found past due date`);
  }

  /**
   * Runs every Sunday at midnight — cleans up old completed/cancelled task schedules.
   */
  @Cron('0 0 * * 0')
  async cleanupInactiveSchedules() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const deleted = await this.prisma.taskSchedule.deleteMany({
      where: {
        isActive: false,
        updatedAt: { lt: thirtyDaysAgo },
      },
    });

    this.logger.log(`🧹 Cleanup: Removed ${deleted.count} stale inactive schedules`);
  }
}
