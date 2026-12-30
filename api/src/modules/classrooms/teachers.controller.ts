import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ClassroomsService } from './classrooms.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeachersController {
  constructor(private classroomsService: ClassroomsService) {}

  @Get(':teacherId/students')
  @Roles('teacher', 'admin')
  getTeacherStudents(
    @Param('teacherId') teacherId: string,
    @CurrentUser() user: AuthUser,
    @Query('search') search?: string,
    @Query('classCode') classCode?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const p = Math.max(1, parseInt(page || '1', 10) || 1);
    const l = Math.min(50, Math.max(1, parseInt(limit || '10', 10) || 10));
    return this.classroomsService.getStudentsByTeacher(teacherId, user, {
      search: search || '',
      classCode: classCode || '',
      page: p,
      limit: l,
    });
  }
}
