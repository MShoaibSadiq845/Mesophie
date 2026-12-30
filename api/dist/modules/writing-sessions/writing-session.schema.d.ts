import { Document, Types } from 'mongoose';
export type WritingSessionDocument = WritingSession & Document;
export declare class WritingSession {
    assignmentId: Types.ObjectId;
    studentId: Types.ObjectId;
    status: 'draft' | 'submitted';
    currentText: string;
    ocrText: string;
    rawInkData: any[];
    revisionHistory: {
        timestamp: number;
        action: string;
        textSnapshot: string;
        pauseDuration: number;
        strokeCount?: number;
        note?: string;
    }[];
    wordCount: number;
    totalPauseMs: number;
    deletionCount: number;
    submittedAt?: Date;
    deletedAt?: Date | null;
}
export declare const WritingSessionSchema: import("mongoose").Schema<WritingSession, import("mongoose").Model<WritingSession, any, any, any, Document<unknown, any, WritingSession, any, {}> & WritingSession & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, WritingSession, Document<unknown, {}, import("mongoose").FlatRecord<WritingSession>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<WritingSession> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
