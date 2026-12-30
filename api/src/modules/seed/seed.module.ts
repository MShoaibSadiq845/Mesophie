import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedController } from './seed.controller';
import { User, UserSchema } from '../users/user.schema';
import { Classroom, ClassroomSchema } from '../classrooms/classroom.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { WritingSession, WritingSessionSchema } from '../writing-sessions/writing-session.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Classroom.name, schema: ClassroomSchema },
      { name: Assignment.name, schema: AssignmentSchema },
      { name: WritingSession.name, schema: WritingSessionSchema },
    ]),
  ],
  controllers: [SeedController],
})
export class SeedModule {}
