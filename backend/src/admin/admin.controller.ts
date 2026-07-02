import { Controller, Get, UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../common/guards/clerk-auth.guard';
// Add a RolesGuard here in production to restrict to Role.ADMIN users
import { AdminService } from './admin.service';

@UseGuards(ClerkAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('stats')
  stats() {
    return this.adminService.stats();
  }

  @Get('interviews')
  recentInterviews() {
    return this.adminService.recentInterviews();
  }
}
