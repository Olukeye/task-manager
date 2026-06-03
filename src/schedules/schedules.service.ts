// src/schedules/schedules.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class SchedulesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateScheduleDto) {
    // Verify task belongs to user
    const task = await this.prisma.task.findUnique({ where: { id: dto.taskId } });
    if (!task) throw new NotFoundException(`Task #${dto.taskId} not found`);
    if (task.userId !== userId) throw new ForbiddenException('Access denied');

    // Check no existing schedule for this task
    const existing = await this.prisma.taskSchedule.findUnique({
      where: { taskId: dto.taskId },
    });
    if (existing) {
      throw new BadRequestException(
        'This task already has a schedule. Update or delete it first.',
      );
    }

    if (!dto.cronExpression && !dto.scheduledAt) {
      throw new BadRequestException('Provide either cronExpression or scheduledAt');
    }

    const nextRunAt = dto.isRecurring
      ? this.getNextCronDate(dto.cronExpression)
      : dto.scheduledAt
        ? new Date(dto.scheduledAt)
        : null;

    return this.prisma.taskSchedule.create({
      data: {
        taskId: dto.taskId,
        userId,
        cronExpression: dto.cronExpression,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
        isRecurring: dto.isRecurring ?? false,
        isActive: true,
        nextRunAt,
      },
      include: { task: { select: { id: true, title: true, status: true } } },
    });
  }

  async findAllForUser(userId: string) {
    return this.prisma.taskSchedule.findMany({
      where: { userId },
      include: { task: { select: { id: true, title: true, status: true, priority: true } } },
      orderBy: { nextRunAt: 'asc' },
    });
  }

  async findOne(id: string, userId: string) {
    const schedule = await this.prisma.taskSchedule.findUnique({
      where: { id },
      include: { task: true },
    });
    if (!schedule) throw new NotFoundException(`Schedule #${id} not found`);
    if (schedule.userId !== userId) throw new ForbiddenException('Access denied');
    return schedule;
  }

  async update(id: string, userId: string, dto: UpdateScheduleDto) {
    await this.findOne(id, userId);

    const nextRunAt =
      dto.cronExpression
        ? this.getNextCronDate(dto.cronExpression)
        : dto.scheduledAt
          ? new Date(dto.scheduledAt)
          : undefined;

    return this.prisma.taskSchedule.update({
      where: { id },
      data: {
        ...dto,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
        nextRunAt,
      },
      include: { task: { select: { id: true, title: true, status: true } } },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    await this.prisma.taskSchedule.delete({ where: { id } });
    return { message: `Schedule #${id} deleted successfully` };
  }

  async toggleActive(id: string, userId: string) {
    const schedule = await this.findOne(id, userId);
    return this.prisma.taskSchedule.update({
      where: { id },
      data: { isActive: !schedule.isActive },
    });
  }

  /** Naive next-run approximation (production would use a proper cron parser) */
  private getNextCronDate(cron?: string): Date | null {
    if (!cron) return null;
    // For demonstration, just set next run to 1 hour from now
    // In production use: npm install cron-parser
    const next = new Date();
    next.setHours(next.getHours() + 1);
    return next;
  }
}
