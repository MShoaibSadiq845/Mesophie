import { IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateClassroomDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(1)
  gradeLevel: string;

  @IsOptional()
  @IsString()
  joinCode?: string;
}

export class UpdateClassroomDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  gradeLevel?: string;

  @IsOptional()
  @IsString()
  joinCode?: string;
}

export class CreateStudentsDto {
  @IsOptional()
  @IsString()
  pseudonymId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  count?: number;

  @IsOptional()
  @IsString()
  prefix?: string;
}

export class UpdateStudentDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  pseudonymId?: string;
}
