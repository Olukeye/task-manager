// src/schedules/schedules.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import { SchedulesService } from './schedules.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Schedules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('schedules')
export class SchedulesController {
  constructor(private schedulesService: SchedulesService) {}

  @Post()
  @ApiOperation({ summary: 'Schedule a task (one-time or recurring)' })
  @ApiResponse({ status: 201, description: 'Schedule created' })
  @ApiResponse({ status: 400, description: 'Bad request — task already has a schedule' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateScheduleDto) {
    return this.schedulesService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all schedules for current user' })
  findAll(@CurrentUser('id') userId: string) {
    return this.schedulesService.findAllForUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single schedule' })
  @ApiParam({ name: 'id', description: 'Schedule UUID' })
  findOne(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.schedulesService.findOne(id, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a schedule' })
  update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateScheduleDto,
  ) {
    return this.schedulesService.update(id, userId, dto);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle schedule active/inactive' })
  toggle(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.schedulesService.toggleActive(id, userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a schedule' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.schedulesService.remove(id, userId);
  }
}
