# 📋 Task Manager API

A full-featured REST API for task management with scheduling, built with **NestJS**, **Prisma**, and **PostgreSQL**.

---

## ✨ Features

- 🔐 **JWT Authentication** — Register, login, secure all endpoints
- 📝 **Full Task CRUD** — Create, read, update, delete tasks
- 🔍 **Advanced Filtering** — Filter by status, priority, tags, search text; paginate & sort
- 📅 **Task Scheduling** — One-time & recurring (cron) schedules
- ⏰ **Background Jobs** — Auto-fire scheduled tasks, overdue detection, weekly cleanup
- 👥 **Role-based Access** — USER and ADMIN roles
- 📊 **Task Statistics** — Per-user stats by status & priority
- 📚 **Swagger Docs** — Full interactive API documentation

---

## 🗂 Project Structure

```
src/
├── auth/               # JWT + Local auth, guards, strategies
│   ├── dto/
│   └── strategies/
├── common/
│   ├── decorators/     # @CurrentUser, @Roles
│   └── guards/         # JwtAuthGuard, RolesGuard
├── prisma/             # PrismaService (global)
├── schedules/          # Schedule CRUD + cron background jobs
│   └── dto/
├── tasks/              # Task CRUD, filtering, bulk ops
│   └── dto/
├── users/              # User profile + stats
├── app.module.ts
└── main.ts
prisma/
├── schema.prisma       # DB schema (User, Task, TaskSchedule)
└── seed.ts             # Demo data seed
```

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+
- Docker & Docker Compose (for PostgreSQL)

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment

```bash
cp .env.example .env
```

### 4. Start PostgreSQL

```bash
docker-compose up -d
```

### 5. Run migrations & seed

```bash
npm run prisma:generate     
npm run prisma:migrate     
npm run prisma:seed         
```

### 6. Start the server

```bash
npm run start:dev
```

API: http://localhost:3000/api/v1  
Swagger: http://localhost:3000/api/docs

---

## 🔑 Demo Credentials (after seed)

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| Admin | admin@taskmanager.com    | Admin@123  |
| User  | john@example.com         | User@123   |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| POST   | /api/v1/auth/register | Register new user  |
| POST   | /api/v1/auth/login    | Login, get JWT     |

### Users (🔒 JWT required)
| Method | Endpoint            | Description            |
|--------|---------------------|------------------------|
| GET    | /api/v1/users/me    | Get own profile        |
| GET    | /api/v1/users/me/stats | Task statistics     |
| GET    | /api/v1/users       | List all users (Admin) |

### Tasks (🔒 JWT required)
| Method | Endpoint                  | Description                     |
|--------|---------------------------|---------------------------------|
| POST   | /api/v1/tasks             | Create task                     |
| GET    | /api/v1/tasks             | List tasks (filter/page/sort)   |
| GET    | /api/v1/tasks/overdue     | Get overdue tasks               |
| GET    | /api/v1/tasks/:id         | Get single task                 |
| PATCH  | /api/v1/tasks/:id         | Update task                     |
| DELETE | /api/v1/tasks/:id         | Delete task                     |
| PATCH  | /api/v1/tasks/bulk/status | Bulk update statuses            |

### Schedules (🔒 JWT required)
| Method | Endpoint                     | Description                  |
|--------|------------------------------|------------------------------|
| POST   | /api/v1/schedules            | Create schedule for a task   |
| GET    | /api/v1/schedules            | List all schedules           |
| GET    | /api/v1/schedules/:id        | Get single schedule          |
| PATCH  | /api/v1/schedules/:id        | Update schedule              |
| PATCH  | /api/v1/schedules/:id/toggle | Toggle active/inactive       |
| DELETE | /api/v1/schedules/:id        | Delete schedule              |

---

## 📅 Task Query Parameters

```
GET /api/v1/tasks?status=PENDING&priority=HIGH&search=design&tags=frontend,ux&sortBy=dueDate&sortOrder=asc&page=1&limit=10
```

| Param      | Values                                        |
|------------|-----------------------------------------------|
| status     | PENDING, IN_PROGRESS, COMPLETED, CANCELLED    |
| priority   | LOW, MEDIUM, HIGH, URGENT                     |
| search     | any string (searches title & description)     |
| tags       | comma-separated list                          |
| sortBy     | title, dueDate, createdAt, priority, status   |
| sortOrder  | asc, desc                                     |
| page       | number (default: 1)                           |
| limit      | 1–100 (default: 10)                           |

---

## ⏰ Scheduled Jobs

| Job                  | Frequency      | Action                                     |
|----------------------|----------------|--------------------------------------------|
| One-time schedules   | Every minute   | Fires scheduled tasks → IN_PROGRESS        |
| Recurring schedules  | Every hour     | Resets recurring tasks → PENDING           |
| Overdue detection    | Daily midnight | Logs tasks past their due date             |
| Schedule cleanup     | Weekly Sunday  | Deletes stale inactive schedules (30d+)    |

---

## 🛠 Useful Commands

```bash
npm run start:dev       
npm run prisma:studio      
npm run prisma:migrate     
npm run build              
npm run start:prod         
```

---

## 🧰 Tech Stack

| Layer        | Technology              |
|--------------|-------------------------|
| Framework    | NestJS 10               |
| ORM          | Prisma 5                |
| Database     | PostgreSQL 16           |
| Auth         | JWT + Passport          |
| Scheduling   | @nestjs/schedule (cron) |
| Validation   | class-validator         |
| Docs         | Swagger / OpenAPI       |
| Containerize | Docker Compose          |
