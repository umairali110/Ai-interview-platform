import { Body, Controller, Get, Param, Post, UseGuards, Req } from '@nestjs/common';
import { ClerkAuthGuard } from '../common/guards/clerk-auth.guard';
import { InterviewService } from './interview.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';

@UseGuards(ClerkAuthGuard)
@Controller('interviews')
export class InterviewController {
  constructor(private interviewService: InterviewService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateInterviewDto) {
    return this.interviewService.create(req.user.id, dto);
  }

  @Get('history')
  history(@Req() req: any) {
    return this.interviewService.history(req.user.id);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    return this.interviewService.findOne(id, req.user.id);
  }

  @Post(':id/start')
  start(@Req() req: any, @Param('id') id: string) {
    return this.interviewService.start(id, req.user.id);
  }

  @Post(':id/answer')
  submitAnswer(@Req() req: any, @Param('id') id: string, @Body() dto: SubmitAnswerDto) {
    return this.interviewService.submitAnswer(id, req.user.id, dto);
  }

  @Post(':id/complete')
  complete(@Req() req: any, @Param('id') id: string) {
    return this.interviewService.complete(id, req.user.id);
  }
}
