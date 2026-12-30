import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RubricCriterionDto {
  @IsString()
  name: string;

  @IsInt()
  @Min(0)
  @Max(100)
  weight: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class CreateAssignmentDto {
  @IsString()
  classroomId: string;

  @IsString()
  @MinLength(2)
  title: string;

  @IsString()
  @MinLength(5)
  instructions: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsEnum(['English', 'German'])
  language?: 'English' | 'German';

  @IsOptional()
  @IsInt()
  @Min(20)
  @Max(10000)
  targetWordCount?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RubricCriterionDto)
  rubricCriteria?: RubricCriterionDto[];

  @IsOptional()
  @IsString()
  dueDate?: string;
}

export class UpdateAssignmentDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  instructions?: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsEnum(['English', 'German'])
  language?: 'English' | 'German';

  @IsOptional()
  @IsInt()
  @Min(20)
  @Max(10000)
  targetWordCount?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RubricCriterionDto)
  rubricCriteria?: RubricCriterionDto[];

  @IsOptional()
  @IsString()
  dueDate?: string;
}
