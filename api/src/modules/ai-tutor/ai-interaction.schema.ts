import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AiInteractionDocument = AiInteraction & Document;

@Schema({ timestamps: true, collection: 'aiInteractions' })
export class AiInteraction {
  @Prop({ type: Types.ObjectId, ref: 'WritingSession', required: true })
  sessionId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  studentId: Types.ObjectId;

  @Prop({ default: '' })
  studentTextContext: string;

  @Prop({ type: Object, required: true })
  aiHintResponse: {
    guidingQuestions: string[];
    structuralHint: string;
    focusArea: string;
    encouragement: string;
  };

  @Prop({
    enum: ['socratic_question', 'structure_hint', 'grammar_nudge'],
    default: 'socratic_question',
  })
  interventionType: 'socratic_question' | 'structure_hint' | 'grammar_nudge';

  @Prop({ default: 0 })
  piiRedactionsCount: number;

  @Prop({ default: 'mesophia-socratic-local' })
  provider: string;

  @Prop({ default: null })
  deletedAt?: Date | null;
}

export const AiInteractionSchema = SchemaFactory.createForClass(AiInteraction);
