import { Document, Types } from 'mongoose';
export type LearningProfileDocument = LearningProfile & Document;
export declare class RecurringErrorItem {
    category: string;
    count: number;
    lastSeen: Date;
    exampleTip: string;
}
export declare class LearningProfile {
    studentId: Types.ObjectId;
    recurringErrors: RecurringErrorItem[];
    competencyScores: {
        argumentation: number;
        structure: number;
        grammar: number;
        criticalThinking: number;
    };
    aiSummaryReport: string;
}
export declare const LearningProfileSchema: import("mongoose").Schema<LearningProfile, import("mongoose").Model<LearningProfile, any, any, any, Document<unknown, any, LearningProfile, any, {}> & LearningProfile & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LearningProfile, Document<unknown, {}, import("mongoose").FlatRecord<LearningProfile>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<LearningProfile> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
