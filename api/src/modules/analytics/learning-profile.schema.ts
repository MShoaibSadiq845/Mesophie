import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type LearningProfileDocument = LearningProfile & Document;

@Schema({ _id: false })
export class RecurringErrorItem {
  @Prop({ required: true })
  category: string;

  @Prop({ default: 1 })
  count: number;

  @Prop({ type: Date, default: Date.now })
  lastSeen: Date;

  @Prop({ default: '' })
  exampleTip: string;
}

@Schema({ timestamps: true, collection: 'learningProfiles' })
export class LearningProfile {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  studentId: Types.ObjectId;

  @Prop({ type: [RecurringErrorItem], default: [] })
  recurringErrors: RecurringErrorItem[];

  @Prop({
    type: Object,
    default: {
      argumentation: 72,
      structure: 76,
      grammar: 80,
      criticalThinking: 70,
    },
  })
  competencyScores: {
    argumentation: number;
    structure: number;
    grammar: number;
    criticalThinking: number;
  };

  @Prop({ default: '' })
  aiSummaryReport: string;
}

export const LearningProfileSchema = SchemaFactory.createForClass(LearningProfile);
