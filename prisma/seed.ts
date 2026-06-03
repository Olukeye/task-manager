// prisma/seed.ts
import { PrismaClient, TaskPriority, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@taskmanager.com' },
    update: {},
    create: {
      email: 'admin@taskmanager.com',
      username: 'admin',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('User@123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      username: 'johndoe',
      password: userPassword,
      role: 'USER',
    },
  });

  // Create sample tasks for the regular user
  const tasks = [
    {
      title: 'Set up project repository',
      description: 'Initialize Git repo and configure CI/CD pipeline',
      status: TaskStatus.COMPLETED,
      priority: TaskPriority.HIGH,
      tags: ['devops', 'setup'],
      userId: user.id,
    },
    {
      title: 'Design database schema',
      description: 'Define all entities and relationships for the application',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      tags: ['database', 'design'],
      userId: user.id,
    },
    {
      title: 'Write unit tests',
      description: 'Cover at least 80% of the codebase with unit tests',
      status: TaskStatus.PENDING,
      priority: TaskPriority.MEDIUM,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      tags: ['testing', 'quality'],
      userId: user.id,
    },
    {
      title: 'Weekly team meeting prep',
      description: 'Prepare agenda and status updates for weekly sync',
      status: TaskStatus.PENDING,
      priority: TaskPriority.LOW,
      tags: ['meetings', 'recurring'],
      userId: user.id,
    },
  ];

  for (const taskData of tasks) {
    const task = await prisma.task.create({ data: taskData });
    console.log(`  ✅ Created task: ${task.title}`);

    // Add a recurring schedule to the "Weekly team meeting" task
    if (task.title === 'Weekly team meeting prep') {
      await prisma.taskSchedule.create({
        data: {
          taskId: task.id,
          userId: user.id,
          cronExpression: '0 8 * * 1', // Every Monday at 8:00 AM
          isRecurring: true,
          isActive: true,
          nextRunAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
      console.log(`  📅 Created schedule for: ${task.title}`);
    }
  }

  console.log('\n✨ Seed complete!');
  console.log('👤 Admin:  admin@taskmanager.com / Admin@123');
  console.log('👤 User:   john@example.com     / User@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
