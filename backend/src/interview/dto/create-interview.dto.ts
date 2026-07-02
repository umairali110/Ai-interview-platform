import { IsString, IsOptional } from 'class-validator';

export class CreateInterviewDto {
  @IsString()
  role: string;

  @IsString()
  level: string;

  @IsOptional()
  @IsString()
  resumeId?: string;
}
