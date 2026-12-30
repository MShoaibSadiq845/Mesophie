import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto, UpdateAssignmentDto } from './dto/assignment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssignmentsController {
  constructor(private assignmentsService: AssignmentsService) {}

  @Post()
  @Roles('teacher', 'admin')
  create(@Body() dto: CreateAssignmentDto, @CurrentUser() user: AuthUser) {
    return this.assignmentsService.create(dto, user);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser, @Query('classroomId') classroomId?: string) {
    return this.assignmentsService.findAll(user, classroomId);
  }

  @Get('due-soon')
  findDueSoon(@CurrentUser() user: AuthUser) {
    return this.assignmentsService.findDueSoon(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.assignmentsService.findOne(id, user);
  }

  @Patch(':id')
  @Roles('teacher', 'admin')
  update(@Param('id') id: string, @Body() dto: UpdateAssignmentDto, @CurrentUser() user: AuthUser) {
    return this.assignmentsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles('teacher', 'admin')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.assignmentsService.remove(id, user);
  }
}
