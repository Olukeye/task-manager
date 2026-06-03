// src/tasks/tasks.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: { ...dto, userId },
      include: { schedule: true },
    });
  }

  async findAll(userId: string, filters: FilterTasksDto) {
    const { status, priority, search, tags, sortBy, sortOrder, page = 1, limit = 10 } = filters;

    const where: any = { userId };

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (tags && tags.length > 0) {
      where.tags = { hasSome: tags };
    }

    const orderBy: any = {};
    if (sortBy) orderBy[sortBy] = sortOrder || 'asc';
    else orderBy.createdAt = 'desc';

    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: { schedule: true },
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      data: tasks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { schedule: true },
    });
    if (!task) throw new NotFoundException(`Task #${id} not found`);
    if (task.userId !== userId) throw new ForbiddenException('Access denied');
    return task;
  }

  async update(id: string, userId: string, dto: UpdateTaskDto) {
    await this.findOne(id, userId); // ownership check
    return this.prisma.task.update({
      where: { id },
      data: dto,
      include: { schedule: true },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId); // ownership check
    await this.prisma.task.delete({ where: { id } });
    return { message: `Task #${id} deleted successfully` };
  }

  async bulkUpdateStatus(ids: string[], status: any, userId: string) {
    // Ensure all tasks belong to user
    const tasks = await this.prisma.task.findMany({
      where: { id: { in: ids }, userId },
    });
    if (tasks.length !== ids.length) {
      throw new ForbiddenException('Some tasks were not found or do not belong to you');
    }

    await this.prisma.task.updateMany({
      where: { id: { in: ids }, userId },
      data: { status },
    });

    return { message: `${ids.length} tasks updated to ${status}` };
  }

  async getOverdueTasks(userId: string) {
    return this.prisma.task.findMany({
      where: {
        userId,
        dueDate: { lt: new Date() },
        status: { notIn: ['COMPLETED', 'CANCELLED'] },
      },
      orderBy: { dueDate: 'asc' },
    });
  }
}
