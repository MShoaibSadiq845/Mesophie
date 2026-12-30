import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WritingSessionDocument = WritingSession & Document;

@Schema({ timestamps: true, collection: 'writingSessions' })
export class WritingSession {
  @Prop({ type: Types.ObjectId, ref: 'Assignment', required: true })
  assignmentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  studentId: Types.ObjectId;

  @Prop({ enum: ['draft', 'submitted'], default: 'draft' })
  status: 'draft' | 'submitted';

  @Prop({ default: '' })
  currentText: string;

  @Prop({ default: '' })
  ocrText: string;

  @Prop({ type: [Object], default: [] })
  rawInkData: any[];

  @Prop({ type: [Object], default: [] })
  revisionHistory: {
    timestamp: number;
    action: string;
    textSnapshot: string;
    pauseDuration: number;
    strokeCount?: number;
    note?: string;
  }[];

  @Prop({ default: 0 })
  wordCount: number;

  @Prop({ default: 0 })
  totalPauseMs: number;

  @Prop({ default: 0 })
  deletionCount: number;

  @Prop({ type: Date })
  submittedAt?: Date;

  @Prop({ default: null })
  deletedAt?: Date | null;
}

export const WritingSessionSchema = SchemaFactory.createForClass(WritingSession);
