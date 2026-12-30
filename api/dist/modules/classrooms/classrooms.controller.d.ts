import { ClassroomsService } from './classrooms.service';
import { CreateClassroomDto, CreateStudentsDto, UpdateClassroomDto, UpdateStudentDto } from './dto/classroom.dto';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class ClassroomsController {
    private classroomsService;
    constructor(classroomsService: ClassroomsService);
    create(dto: CreateClassroomDto, user: AuthUser): Promise<{
        id: string;
        classCode: string;
        studentCount: number;
        teacherId: import("mongoose").Types.ObjectId;
        name: string;
        gradeLevel: string;
        joinCode: string;
        isActive: boolean;
        studentIds: import("mongoose").Types.ObjectId[];
        deletedAt?: Date | null;
        _id: import("mongoose").Types.ObjectId;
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
    findAll(user: AuthUser): Promise<{
        id: string;
        studentCount: number;
        students: {
            id: string;
            pseudonymId: string;
            role: "admin" | "teacher" | "student";
            createdAt: any;
        }[];
        teacherId: import("mongoose").Types.ObjectId;
        name: string;
        gradeLevel: string;
        joinCode: string;
        classCode?: string;
        isActive: boolean;
        studentIds: import("mongoose").Types.ObjectId[];
        deletedAt?: Date | null;
        _id: import("mongoose").Types.ObjectId;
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
        teacherId: import("mongoose").Types.ObjectId;
        name: string;
        gradeLevel: string;
        joinCode: string;
        classCode?: string;
        isActive: boolean;
        studentIds: import("mongoose").Types.ObjectId[];
        deletedAt?: Date | null;
        _id: import("mongoose").Types.ObjectId;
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
    update(id: string, dto: UpdateClassroomDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./classroom.schema").ClassroomDocument, {}, {}> & import("./classroom.schema").Classroom & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
    getStudents(id: string, user: AuthUser, search?: string, page?: string, limit?: string): Promise<{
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
    updateStudent(id: string, studentId: string, dto: UpdateStudentDto, user: AuthUser): Promise<{
        id: string;
        pseudonymId: string;
    }>;
    removeStudent(id: string, studentId: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
}
