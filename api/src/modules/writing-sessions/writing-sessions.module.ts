import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WritingSession, WritingSessionSchema } from './writing-session.schema';
import { WritingSessionsService } from './writing-sessions.service';
import { WritingSessionsController } from './writing-sessions.controller';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WritingSession.name, schema: WritingSessionSchema },
      { name: Assignment.name, schema: AssignmentSchema },
    ]),
    AnalyticsModule,
  ],
  controllers: [WritingSessionsController],
  providers: [WritingSessionsService],
  exports: [WritingSessionsService, MongooseModule],
})
export class WritingSessionsModule {}
