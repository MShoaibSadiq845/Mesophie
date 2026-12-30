import { Model, Types } from 'mongoose';
import { Classroom, ClassroomDocument } from './classroom.schema';
import { UsersService } from '../users/users.service';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateClassroomDto, CreateStudentsDto, UpdateClassroomDto, UpdateStudentDto } from './dto/classroom.dto';
export declare class ClassroomsService {
    private classroomModel;
    private usersService;
    constructor(classroomModel: Model<ClassroomDocument>, usersService: UsersService);
    private generateJoinCode;
    create(dto: CreateClassroomDto, user: AuthUser): Promise<{
        id: string;
        classCode: string;
        studentCount: number;
        teacherId: Types.ObjectId;
        name: string;
        gradeLevel: string;
        joinCode: string;
        isActive: boolean;
        studentIds: Types.ObjectId[];
        deletedAt?: Date | null;
        _id: Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    }>;
    findMyClasses(user: AuthUser): Promise<any[]>;
    getStudentsByTeacher(teacherId: string, user: AuthUser, params: {
        search?: string;
        classCode?: string;
        page?: number;
        limit?: number;
    }): Promise<{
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
    findAll(user: AuthUser): Promise<{
        id: string;
        studentCount: number;
        students: {
            id: string;
            pseudonymId: string;
            role: "admin" | "teacher" | "student";
            createdAt: any;
        }[];
        teacherId: Types.ObjectId;
        name: string;
        gradeLevel: string;
        joinCode: string;
        classCode?: string;
        isActive: boolean;
        studentIds: Types.ObjectId[];
        deletedAt?: Date | null;
        _id: Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    }[]>;
    findOne(id: string, user: AuthUser): Promise<{
        id: string;
        studentCount: number;
        students: {
            id: string;
            pseudonymId: string;
            role: "admin" | "teacher" | "student";
            createdAt: any;
        }[];
        teacherId: Types.ObjectId;
        name: string;
        gradeLevel: string;
        joinCode: string;
        classCode?: string;
        isActive: boolean;
        studentIds: Types.ObjectId[];
        deletedAt?: Date | null;
        _id: Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    }>;
    update(id: string, dto: UpdateClassroomDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, ClassroomDocument, {}, {}> & Classroom & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
    getStudentsPaginated(classroomId: string, user: AuthUser, search?: string, page?: number, limit?: number): Promise<{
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
    addStudents(id: string, dto: CreateStudentsDto, user: AuthUser): Promise<{
        created: any[];
        joinCode: string;
    }>;
    updateStudent(classroomId: string, studentId: string, dto: UpdateStudentDto, user: AuthUser): Promise<{
        id: string;
        pseudonymId: string;
    }>;
    removeStudent(classroomId: string, studentId: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
}
