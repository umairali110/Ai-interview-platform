import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async stats() {
    const [userCount, interviewCount, avgScore] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.interview.count(),
      this.prisma.interview.aggregate({ _avg: { overallScore: true } }),
    ]);

    return {
      userCount,
      interviewCount,
      avgScore: avgScore._avg.overallScore ?? 0,
    };
  }

  async recentInterviews() {
    return this.prisma.interview.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { user: { select: { name: true, email: true } } },
    });
  }
}
