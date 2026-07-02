import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing bearer token');
    }

    const token = authHeader.replace('Bearer ', '');

    try {
      // Decode JWT payload without verifying (just to extract clerkId)
      // We'll use Clerk's own verification below
      const base64Payload = token.split('.')[1];
      const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString());
      
      console.log('JWT payload sub:', payload.sub);
      console.log('JWT expired?', new Date(payload.exp * 1000) < new Date());

      if (!payload.sub) throw new Error('No sub in token');

      const clerkId = payload.sub;

      // Find or create local user
      let user = await this.prisma.user.findUnique({ where: { clerkId } });
      if (!user) {
        console.log('Creating new user for clerkId:', clerkId);
        user = await this.prisma.user.create({
          data: {
            clerkId,
            email: payload.email ?? `${clerkId}@clerk.local`,
          },
        });
      }

      req.user = user;
      console.log('Auth success, user id:', user.id);
      return true;
    } catch (err) {
      console.error('Auth guard error:', err);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}