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
import { ClassroomsService } from './classrooms.service';
import {
  CreateClassroomDto,
  CreateStudentsDto,
  UpdateClassroomDto,
  UpdateStudentDto,
} from './dto/classroom.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('classrooms')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClassroomsController {
  constructor(private classroomsService: ClassroomsService) {}

  @Post()
  @Roles('teacher', 'admin')
  create(@Body() dto: CreateClassroomDto, @CurrentUser() user: AuthUser) {
    return this.classroomsService.create(dto, user);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.classroomsService.findAll(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.classroomsService.findOne(id, user);
  }

  @Patch(':id')
  @Roles('teacher', 'admin')
  update(@Param('id') id: string, @Body() dto: UpdateClassroomDto, @CurrentUser() user: AuthUser) {
    return this.classroomsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles('teacher', 'admin')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.classroomsService.remove(id, user);
  }

  @Get(':id/students')
  @Roles('teacher', 'admin')
  getStudents(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const p = Math.max(1, parseInt(page || '1', 10) || 1);
    const l = Math.min(50, Math.max(1, parseInt(limit || '10', 10) || 10));
    return this.classroomsService.getStudentsPaginated(id, user, search || '', p, l);
  }

  @Post(':id/students')
  @Roles('teacher', 'admin')
  addStudents(@Param('id') id: string, @Body() dto: CreateStudentsDto, @CurrentUser() user: AuthUser) {
    return this.classroomsService.addStudents(id, dto, user);
  }

  @Patch(':id/students/:studentId')
  @Roles('teacher', 'admin')
  updateStudent(
    @Param('id') id: string,
    @Param('studentId') studentId: string,
    @Body() dto: UpdateStudentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classroomsService.updateStudent(id, studentId, dto, user);
  }

  @Delete(':id/students/:studentId')
  @Roles('teacher', 'admin')
  removeStudent(
    @Param('id') id: string,
    @Param('studentId') studentId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classroomsService.removeStudent(id, studentId, user);
  }
}
