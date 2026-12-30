import { Document, Types } from 'mongoose';
export type AssignmentDocument = Assignment & Document;
export declare class RubricCriterion {
    name: string;
    weight: number;
    description: string;
}
export declare class Assignment {
    classroomId: Types.ObjectId;
    teacherId: Types.ObjectId;
    title: string;
    instructions: string;
    subject: string;
    language: 'English' | 'German';
    targetWordCount: number;
    rubricCriteria: RubricCriterion[];
    dueDate?: Date;
    deletedAt?: Date | null;
}
export declare const AssignmentSchema: import("mongoose").Schema<Assignment, import("mongoose").Model<Assignment, any, any, any, Document<unknown, any, Assignment, any, {}> & Assignment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Assignment, Document<unknown, {}, import("mongoose").FlatRecord<Assignment>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Assignment> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
