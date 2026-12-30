import { IsArray, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  assignmentId: string;
}

export class UpdateSessionDto {
  @IsOptional()
  @IsString()
  currentText?: string;

  @IsOptional()
  @IsString()
  ocrText?: string;

  @IsOptional()
  @IsArray()
  rawInkData?: any[];

  @IsOptional()
  @IsArray()
  newRevisions?: {
    timestamp: number;
    action: string;
    textSnapshot: string;
    pauseDuration: number;
    strokeCount?: number;
    note?: string;
  }[];

  @IsOptional()
  @IsNumber()
  totalPauseMs?: number;

  @IsOptional()
  @IsNumber()
  deletionCount?: number;

  @IsOptional()
  @IsEnum(['draft', 'submitted'])
  status?: 'draft' | 'submitted';
}

export class OcrRequestDto {
  @IsArray()
  strokes: any[];

  @IsOptional()
  @IsString()
  imageBase64?: string;

  @IsOptional()
  @IsString()
  language?: string;
}
