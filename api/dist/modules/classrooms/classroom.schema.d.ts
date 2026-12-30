import { Document, Types } from 'mongoose';
export type ClassroomDocument = Classroom & Document;
export declare class Classroom {
    teacherId: Types.ObjectId;
    name: string;
    gradeLevel: string;
    joinCode: string;
    classCode?: string;
    isActive: boolean;
    studentIds: Types.ObjectId[];
    deletedAt?: Date | null;
}
export declare const ClassroomSchema: import("mongoose").Schema<Classroom, import("mongoose").Model<Classroom, any, any, any, Document<unknown, any, Classroom, any, {}> & Classroom & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Classroom, Document<unknown, {}, import("mongoose").FlatRecord<Classroom>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Classroom> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
