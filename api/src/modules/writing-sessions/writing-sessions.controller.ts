import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { WritingSessionsService } from './writing-sessions.service';
import { CreateSessionDto, OcrRequestDto, UpdateSessionDto } from './dto/writing-session.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class WritingSessionsController {
  constructor(private sessionsService: WritingSessionsService) {}

  @Post()
  create(@Body() dto: CreateSessionDto, @CurrentUser() user: AuthUser) {
    return this.sessionsService.createOrResume(dto, user);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser, @Query('assignmentId') assignmentId?: string) {
    return this.sessionsService.findAll(user, assignmentId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.sessionsService.findOne(id, user);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSessionDto, @CurrentUser() user: AuthUser) {
    return this.sessionsService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.sessionsService.remove(id, user);
  }

  @Post(':id/ocr')
  ocr(@Param('id') id: string, @Body() dto: OcrRequestDto, @CurrentUser() user: AuthUser) {
    return this.sessionsService.convertInkToText(id, dto, user);
  }
}
