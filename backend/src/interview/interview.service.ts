import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class InterviewService {
  constructor(
    private prisma: PrismaService,
    private ai: AiService,
  ) {}

  async create(userId: string, dto: { role: string; level: string; resumeId?: string }) {
    try {
      let resumeText: string | undefined;
      let skills: string[] = [];

      if (dto.resumeId) {
        const resume = await this.prisma.resume.findUnique({
          where: { id: dto.resumeId },
        });
        if (resume) {
          resumeText = resume.parsedText ?? undefined;
          skills = resume.skills ?? [];
          console.log('Resume found, skills:', skills);
        }
      }

      console.log('Generating questions for:', dto.role, dto.level);
      const questions = await this.ai.generateQuestions({
        role: dto.role,
        level: dto.level,
        resumeText,
        skills,
        count: 5,
      });
      console.log('Questions generated:', questions);

      return this.prisma.interview.create({
        data: {
          userId,
          role: dto.role,
          level: dto.level,
          resumeId: dto.resumeId,
          status: 'PENDING',
          questions: {
            create: questions.map((q, i) => ({ order: i, prompt: q })),
          },
        },
        include: { questions: true },
      });
    } catch (err) {
      console.error('Interview create error:', err);
      throw err;
    }
  }

  async findOne(id: string, userId: string) {
    const interview = await this.prisma.interview.findFirst({
      where: { id, userId },
      include: { questions: { orderBy: { order: 'asc' } } },
    });
    if (!interview) throw new NotFoundException('Interview not found');
    return interview;
  }

  async start(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.interview.update({
      where: { id },
      data: { status: 'IN_PROGRESS', startedAt: new Date() },
    });
  }

  async submitAnswer(
    interviewId: string,
    userId: string,
    dto: { questionId: string; answerText: string; audioUrl?: string },
  ) {
    const interview = await this.findOne(interviewId, userId);

    const question = interview.questions.find((q) => q.id === dto.questionId);
    if (!question) throw new NotFoundException('Question not found');

    const evaluation = await this.ai.evaluateAnswer(
      question.prompt,
      dto.answerText,
      interview.role,
    );

    return this.prisma.question.update({
      where: { id: dto.questionId },
      data: {
        answerText: dto.answerText,
        audioUrl: dto.audioUrl,
        score: evaluation.score,
        feedback: evaluation.feedback,
      },
    });
  }

  async complete(id: string, userId: string) {
    const interview = await this.findOne(id, userId);

    const evaluations = interview.questions
      .filter((q) => q.score != null)
      .map((q) => ({
        score: q.score!,
        feedback: q.feedback || '',
        strengths: [] as string[],
        weaknesses: [] as string[],
      }));

    const report = await this.ai.buildFinalReport({
      role: interview.role,
      level: interview.level,
      evaluations,
    });

    return this.prisma.interview.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        overallScore: report.overallScore,
        strengths: report.strengths,
        weaknesses: report.weaknesses,
        roadmap: report.roadmap as any,
      },
    });
  }

  async history(userId: string) {
    return this.prisma.interview.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        role: true,
        level: true,
        status: true,
        overallScore: true,
        createdAt: true,
      },
    });
  }
}