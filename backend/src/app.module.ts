import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { InterviewModule } from './interview/interview.module';
import { AiModule } from './ai/ai.module';
import { ResumeModule } from './resume/resume.module';
import { AdminModule } from './admin/admin.module';
import { ClerkAuthGuard } from './common/guards/clerk-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    InterviewModule,
    AiModule,
    ResumeModule,
    AdminModule,
  ],
  providers: [ClerkAuthGuard],
})
export class AppModule {}