import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AiTutorService } from './ai-tutor.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('ai-tutor')
@UseGuards(JwtAuthGuard)
export class AiTutorController {
  constructor(private aiTutorService: AiTutorService) {}

  @Post('hint')
  generateHint(
    @Body() body: { sessionId: string; currentText?: string; pauseDurationMs?: number },
    @CurrentUser() user: AuthUser,
  ) {
    return this.aiTutorService.generateHint(body, user);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.aiTutorService.findAll(user);
  }

  @Get(':sessionId')
  findBySession(@Param('sessionId') sessionId: string) {
    return this.aiTutorService.findBySession(sessionId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.aiTutorService.remove(id, user);
  }
}
