import { Document, Types } from 'mongoose';
export type AiInteractionDocument = AiInteraction & Document;
export declare class AiInteraction {
    sessionId: Types.ObjectId;
    studentId: Types.ObjectId;
    studentTextContext: string;
    aiHintResponse: {
        guidingQuestions: string[];
        structuralHint: string;
        focusArea: string;
        encouragement: string;
    };
    interventionType: 'socratic_question' | 'structure_hint' | 'grammar_nudge';
    piiRedactionsCount: number;
    provider: string;
    deletedAt?: Date | null;
}
export declare const AiInteractionSchema: import("mongoose").Schema<AiInteraction, import("mongoose").Model<AiInteraction, any, any, any, Document<unknown, any, AiInteraction, any, {}> & AiInteraction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, AiInteraction, Document<unknown, {}, import("mongoose").FlatRecord<AiInteraction>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<AiInteraction> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
