import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../common/guards/clerk-auth.guard';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // Called once on frontend after Clerk sign-in to sync the user record
  @UseGuards(ClerkAuthGuard)
  @Post('sync')
  async sync(@Req() req: any, @Body() body: { email: string; name?: string }) {
    return this.authService.syncUser(req.auth.clerkId, body.email, body.name);
  }
}
