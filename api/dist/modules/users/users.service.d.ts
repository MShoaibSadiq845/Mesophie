import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
export declare class UsersService {
    private userModel;
    constructor(userModel: Model<UserDocument>);
    findByEmail(email: string, includePassword?: boolean): Promise<UserDocument | null>;
    findById(id: string): Promise<UserDocument | null>;
    findByPseudonymAndClassroom(pseudonymId: string, classroomId: string, classCode?: string): Promise<UserDocument | null>;
    create(data: Partial<User>): Promise<UserDocument>;
    update(id: string, data: Partial<User>): Promise<UserDocument>;
    updateStudentsClassCode(classroomId: string, classCode: string): Promise<void>;
    softDelete(id: string): Promise<void>;
    hardDelete(id: string): Promise<void>;
    findStudentsByClassroom(classroomId: string, teacherId?: string): Promise<UserDocument[]>;
    findStudentsPaginated(params: {
        classroomId: string;
        teacherId?: string;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: {
            id: any;
            pseudonymId: any;
            classCode: any;
            teacherId: any;
            classroomId: any;
            isRestricted: boolean;
            status: any;
            joinedAt: any;
            createdAt: any;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    }>;
    findTeacherStudentsPaginated(filter: any, page?: number, limit?: number): Promise<{
        data: {
            id: any;
            pseudonymId: any;
            classCode: any;
            className: any;
            classroomId: any;
            isRestricted: boolean;
            status: any;
            joinedAt: any;
            createdAt: any;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    }>;
}
