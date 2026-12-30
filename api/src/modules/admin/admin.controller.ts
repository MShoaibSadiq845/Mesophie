import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { IsBoolean, IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

class RestrictUserDto {
  @IsBoolean()
  isRestricted: boolean;

  @IsOptional()
  @IsString()
  reason?: string;
}

class CreateTeacherDto {
  @IsString()
  @MinLength(2)
  fullName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

class UpdateTeacherPasswordDto {
  @IsString()
  @MinLength(6)
  password: string;
}

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  private parsePage(page?: string): number {
    const n = parseInt(page || '1', 10);
    return Number.isFinite(n) && n >= 1 ? n : 1;
  }

  private parseLimit(limit?: string): number {
    const n = parseInt(limit || '10', 10);
    return Number.isFinite(n) && n >= 1 && n <= 50 ? n : 10;
  }

  @Get('overview')
  getOverview(@Query('days') days?: string) {
    return this.adminService.getOverview(days === '30' ? 30 : 7);
  }

  @Get('teachers')
  getTeachers(
    @Query('search') search?: string,
    @Query('status') status?: 'all' | 'active' | 'restricted',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getTeachers(
      search || '',
      status || 'all',
      this.parsePage(page),
      this.parseLimit(limit),
    );
  }

  @Post('teachers')
  createTeacher(@Body() dto: CreateTeacherDto) {
    return this.adminService.createTeacher(dto);
  }

  @Patch('teachers/:id/password')
  updateTeacherPassword(
    @Param('id') id: string,
    @Body() dto: UpdateTeacherPasswordDto,
  ) {
    return this.adminService.updateTeacherPassword(id, dto.password);
  }

  @Get('teachers-summary')
  getTeachersSummary(
    @Query('search') search?: string,
    @Query('status') status?: 'all' | 'active' | 'restricted',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getTeachersSummary(
      search || '',
      status || 'all',
      this.parsePage(page),
      this.parseLimit(limit),
    );
  }

  @Get('students')
  getStudents(
    @Query('search') search?: string,
    @Query('status') status?: 'all' | 'active' | 'restricted',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getStudents(
      search || '',
      status || 'all',
      this.parsePage(page),
      this.parseLimit(limit),
    );
  }

  @Get('classrooms')
  getClassrooms(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getClassrooms(
      search || '',
      this.parsePage(page),
      this.parseLimit(limit),
    );
  }

  @Get('restrictions')
  getRestrictions(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getRestrictions(
      search || '',
      this.parsePage(page),
      this.parseLimit(limit),
    );
  }

  @Patch('users/:id/restriction')
  updateRestriction(
    @Param('id') id: string,
    @Body() dto: RestrictUserDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.updateUserRestriction(id, admin.userId, dto);
  }

  @Get('data')
  getPlatformData(@Query('search') search?: string) {
    return this.adminService.getPlatformData(search || '');
  }
}
