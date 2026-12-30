import { Model, Types } from 'mongoose';
import { Assignment, AssignmentDocument } from './assignment.schema';
import { ClassroomDocument } from '../classrooms/classroom.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateAssignmentDto, UpdateAssignmentDto } from './dto/assignment.dto';
export declare class AssignmentsService {
    private assignmentModel;
    private classroomModel;
    constructor(assignmentModel: Model<AssignmentDocument>, classroomModel: Model<ClassroomDocument>);
    private parseAndValidateDueDate;
    create(dto: CreateAssignmentDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, AssignmentDocument, {}, {}> & Assignment & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findDueSoon(user: AuthUser): Promise<{
        id: string;
        classroomId: Types.ObjectId;
        teacherId: Types.ObjectId;
        title: string;
        instructions: string;
        subject: string;
        language: "English" | "German";
        targetWordCount: number;
        rubricCriteria: import("./assignment.schema").RubricCriterion[];
        dueDate?: Date;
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
    findAll(user: AuthUser, classroomId?: string): Promise<{
        id: string;
        classroomId: Types.ObjectId;
        teacherId: Types.ObjectId;
        title: string;
        instructions: string;
        subject: string;
        language: "English" | "German";
        targetWordCount: number;
        rubricCriteria: import("./assignment.schema").RubricCriterion[];
        dueDate?: Date;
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
        classroomId: Types.ObjectId;
        teacherId: Types.ObjectId;
        title: string;
        instructions: string;
        subject: string;
        language: "English" | "German";
        targetWordCount: number;
        rubricCriteria: import("./assignment.schema").RubricCriterion[];
        dueDate?: Date;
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
    update(id: string, dto: UpdateAssignmentDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, AssignmentDocument, {}, {}> & Assignment & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
}
