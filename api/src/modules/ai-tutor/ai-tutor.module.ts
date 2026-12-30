import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiInteraction, AiInteractionSchema } from './ai-interaction.schema';
import { AiTutorService } from './ai-tutor.service';
import { AiTutorController } from './ai-tutor.controller';
import { WritingSession, WritingSessionSchema } from '../writing-sessions/writing-session.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AiInteraction.name, schema: AiInteractionSchema },
      { name: WritingSession.name, schema: WritingSessionSchema },
      { name: Assignment.name, schema: AssignmentSchema },
    ]),
  ],
  controllers: [AiTutorController],
  providers: [AiTutorService],
  exports: [AiTutorService, MongooseModule],
})
export class AiTutorModule {}
