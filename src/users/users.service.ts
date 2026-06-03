// src/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, username: true, role: true, createdAt: true },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, username: true, role: true, createdAt: true, password: true },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByUsername(username: string) {
    return this.prisma.user.findUnique({ where: { username } });
  }

  async create(data: { email: string; username: string; password: string; role?: any }) {
    return this.prisma.user.create({
      data,
      select: { id: true, email: true, username: true, role: true, createdAt: true },
    });
  }

  async getProfile(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true,
        _count: { select: { tasks: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async getTaskStats(userId: string) {
    const [total, byStatus, byPriority] = await Promise.all([
      this.prisma.task.count({ where: { userId } }),
      this.prisma.task.groupBy({
        by: ['status'],
        where: { userId },
        _count: { _all: true },
      }),
      this.prisma.task.groupBy({
        by: ['priority'],
        where: { userId },
        _count: { _all: true },
      }),
    ]);

    return {
      total,
      byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count._all])),
      byPriority: Object.fromEntries(byPriority.map((p) => [p.priority, p._count._all])),
    };
  }
}
