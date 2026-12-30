import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Classroom, ClassroomSchema } from './classroom.schema';
import { ClassroomsService } from './classrooms.service';
import { ClassroomsController } from './classrooms.controller';
import { ClassesController } from './classes.controller';
import { TeachersController } from './teachers.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Classroom.name, schema: ClassroomSchema }]),
    UsersModule,
  ],
  controllers: [ClassroomsController, ClassesController, TeachersController],
  providers: [ClassroomsService],
  exports: [ClassroomsService, MongooseModule],
})
export class ClassroomsModule {}
