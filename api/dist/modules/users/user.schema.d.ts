import { Document, Types } from 'mongoose';
export type UserDocument = User & Document;
export declare class User {
    role: 'admin' | 'teacher' | 'student';
    name?: string;
    address?: string;
    avatarUrl?: string;
    googleId?: string;
    email?: string;
    passwordHash?: string;
    pseudonymId?: string;
    classCode?: string;
    teacherId?: Types.ObjectId;
    classroomId?: Types.ObjectId;
    isRestricted: boolean;
    status: 'active' | 'inactive';
    joinedAt?: Date;
    restrictionReason?: string | null;
    restrictedAt?: Date | null;
    deletedAt?: Date | null;
}
export declare const UserSchema: import("mongoose").Schema<User, import("mongoose").Model<User, any, any, any, Document<unknown, any, User, any, {}> & User & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, User, Document<unknown, {}, import("mongoose").FlatRecord<User>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<User> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
