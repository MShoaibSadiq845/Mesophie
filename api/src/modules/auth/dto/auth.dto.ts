import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export class TeacherRegisterDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsEnum(['teacher', 'admin'])
  role?: 'teacher' | 'admin';
}

export class TeacherLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class StudentLoginDto {
  @IsString()
  @MinLength(2)
  joinCode: string;

  @IsString()
  @MinLength(2)
  pseudonymId: string;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
