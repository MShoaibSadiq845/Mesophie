import { Controller, Delete, Get, Param, UseGuards } from '@nestjs/common';
import { GdprService } from './gdpr.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('gdpr')
@UseGuards(JwtAuthGuard)
export class GdprController {
  constructor(private gdprService: GdprService) {}

  @Get('status')
  getStatus(@CurrentUser() user: AuthUser) {
    return this.gdprService.getPrivacyStatus(user);
  }

  @Get('progress-report')
  getProgressReport(@CurrentUser() user: AuthUser) {
    return this.gdprService.getProgressReport(user);
  }

  @Get('export/:userId')
  exportData(@Param('userId') userId: string, @CurrentUser() user: AuthUser) {
    return this.gdprService.exportUserData(userId, user);
  }

  @Delete('erase/:userId')
  eraseData(@Param('userId') userId: string, @CurrentUser() user: AuthUser) {
    return this.gdprService.eraseUserData(userId, user);
  }
}
