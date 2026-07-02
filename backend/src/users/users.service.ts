import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findByClerkId(clerkId: string) {
    return this.prisma.user.findUnique({ where: { clerkId } });
  }

  me(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: { interviews: { orderBy: { createdAt: 'desc' }, take: 5 } },
    });
  }
}
