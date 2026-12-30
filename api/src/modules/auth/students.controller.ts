import { Body, Controller, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';

class StudentJoinDto {
  @IsString()
  @MinLength(3)
  classCode: string;

  @IsString()
  @MinLength(2)
  pseudonymId: string;
}

@Controller('students')
export class StudentsController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Post('join')
  async join(@Body() dto: StudentJoinDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.joinStudentByClassCode(dto);
    res.cookie('mesophia_token', result.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: this.configService.get<boolean>('cookieSecure') || false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return result;
  }
}
