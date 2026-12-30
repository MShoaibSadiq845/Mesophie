import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, MinLength } from 'class-validator';
import { ClassroomsService } from './classrooms.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

class CreateClassAliasDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsOptional()
  @IsString()
  gradeLevel?: string;

  @IsOptional()
  @IsString()
  classCode?: string;
}

@Controller('classes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClassesController {
  constructor(private classroomsService: ClassroomsService) {}

  @Post()
  @Roles('teacher', 'admin')
  createClass(@Body() dto: CreateClassAliasDto, @CurrentUser() user: AuthUser) {
    return this.classroomsService.create(
      {
        name: dto.name,
        gradeLevel: dto.gradeLevel || 'General',
        joinCode: dto.classCode,
      },
      user,
    );
  }

  @Get('my-classes')
  @Roles('teacher', 'admin')
  getMyClasses(@CurrentUser() user: AuthUser) {
    return this.classroomsService.findMyClasses(user);
  }
}
