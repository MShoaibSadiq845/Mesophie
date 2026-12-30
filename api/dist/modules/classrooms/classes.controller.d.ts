import { ClassroomsService } from './classrooms.service';
import { AuthUser } from '../../common/decorators/current-user.decorator';
declare class CreateClassAliasDto {
    name: string;
    gradeLevel?: string;
    classCode?: string;
}
export declare class ClassesController {
    private classroomsService;
    constructor(classroomsService: ClassroomsService);
    createClass(dto: CreateClassAliasDto, user: AuthUser): Promise<{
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
    getMyClasses(user: AuthUser): Promise<any[]>;
}
export {};
