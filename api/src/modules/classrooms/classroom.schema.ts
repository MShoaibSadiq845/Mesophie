import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ClassroomDocument = Classroom & Document;

@Schema({ timestamps: true, collection: 'classrooms' })
export class Classroom {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  teacherId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, default: 'General', trim: true })
  gradeLevel: string;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  joinCode: string;

  @Prop({ uppercase: true, trim: true })
  classCode?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  studentIds: Types.ObjectId[];

  @Prop({ default: null })
  deletedAt?: Date | null;
}

export const ClassroomSchema = SchemaFactory.createForClass(Classroom);
