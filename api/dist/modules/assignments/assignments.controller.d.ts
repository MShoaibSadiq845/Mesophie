import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto, UpdateAssignmentDto } from './dto/assignment.dto';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AssignmentsController {
    private assignmentsService;
    constructor(assignmentsService: AssignmentsService);
    create(dto: CreateAssignmentDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./assignment.schema").AssignmentDocument, {}, {}> & import("./assignment.schema").Assignment & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findAll(user: AuthUser, classroomId?: string): Promise<{
        id: string;
        classroomId: import("mongoose").Types.ObjectId;
        teacherId: import("mongoose").Types.ObjectId;
        title: string;
        instructions: string;
        subject: string;
        language: "English" | "German";
        targetWordCount: number;
        rubricCriteria: import("./assignment.schema").RubricCriterion[];
        dueDate?: Date;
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
    findDueSoon(user: AuthUser): Promise<{
        id: string;
        classroomId: import("mongoose").Types.ObjectId;
        teacherId: import("mongoose").Types.ObjectId;
        title: string;
        instructions: string;
        subject: string;
        language: "English" | "German";
        targetWordCount: number;
        rubricCriteria: import("./assignment.schema").RubricCriterion[];
        dueDate?: Date;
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
        classroomId: import("mongoose").Types.ObjectId;
        teacherId: import("mongoose").Types.ObjectId;
        title: string;
        instructions: string;
        subject: string;
        language: "English" | "German";
        targetWordCount: number;
        rubricCriteria: import("./assignment.schema").RubricCriterion[];
        dueDate?: Date;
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
    update(id: string, dto: UpdateAssignmentDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./assignment.schema").AssignmentDocument, {}, {}> & import("./assignment.schema").Assignment & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
}
