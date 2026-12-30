import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GdprService } from './gdpr.service';
import { GdprController } from './gdpr.controller';
import { User, UserSchema } from '../users/user.schema';
import { Classroom, ClassroomSchema } from '../classrooms/classroom.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { WritingSession, WritingSessionSchema } from '../writing-sessions/writing-session.schema';
import { AiInteraction, AiInteractionSchema } from '../ai-tutor/ai-interaction.schema';
import { LearningProfile, LearningProfileSchema } from '../analytics/learning-profile.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Classroom.name, schema: ClassroomSchema },
      { name: Assignment.name, schema: AssignmentSchema },
      { name: WritingSession.name, schema: WritingSessionSchema },
      { name: AiInteraction.name, schema: AiInteractionSchema },
      { name: LearningProfile.name, schema: LearningProfileSchema },
    ]),
  ],
  controllers: [GdprController],
  providers: [GdprService],
})
export class GdprModule {}
