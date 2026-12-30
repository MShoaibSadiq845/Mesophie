import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('public-stats')
  publicStats() {
    return this.analyticsService.getPublicStats();
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard)
  dashboard(@CurrentUser() user: AuthUser) {
    return this.analyticsService.getDashboardOverview(user);
  }

  @Get('profile/:studentId')
  @UseGuards(JwtAuthGuard)
  profile(@Param('studentId') studentId: string) {
    return this.analyticsService.getProfile(studentId);
  }
}
