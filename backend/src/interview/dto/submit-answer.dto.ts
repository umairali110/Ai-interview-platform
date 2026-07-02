import { IsString, IsOptional } from 'class-validator';

export class SubmitAnswerDto {
  @IsString()
  questionId: string;

  @IsString()
  answerText: string; // from speech-to-text on the frontend

  @IsOptional()
  @IsString()
  audioUrl?: string;
}
