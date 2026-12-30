import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AssignmentDocument = Assignment & Document;

@Schema({ _id: false })
export class RubricCriterion {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, default: 25 })
  weight: number;

  @Prop({ default: '' })
  description: string;
}

@Schema({ timestamps: true, collection: 'assignments' })
export class Assignment {
  @Prop({ type: Types.ObjectId, ref: 'Classroom', required: true })
  classroomId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  teacherId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true })
  instructions: string;

  @Prop({ required: true, default: 'General Writing' })
  subject: string;

  @Prop({ enum: ['English', 'German'], default: 'English' })
  language: 'English' | 'German';

  @Prop({ default: 300 })
  targetWordCount: number;

  @Prop({ type: [RubricCriterion], default: [] })
  rubricCriteria: RubricCriterion[];

  @Prop({ type: Date })
  dueDate?: Date;

  @Prop({ default: null })
  deletedAt?: Date | null;
}

export const AssignmentSchema = SchemaFactory.createForClass(Assignment);
