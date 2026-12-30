import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LearningProfile, LearningProfileSchema } from './learning-profile.schema';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { WritingSession, WritingSessionSchema } from '../writing-sessions/writing-session.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { Classroom, ClassroomSchema } from '../classrooms/classroom.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LearningProfile.name, schema: LearningProfileSchema },
      { name: WritingSession.name, schema: WritingSessionSchema },
      { name: Assignment.name, schema: AssignmentSchema },
      { name: Classroom.name, schema: ClassroomSchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService, MongooseModule],
})
export class AnalyticsModule {}
