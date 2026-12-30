import { ConfigService } from '@nestjs/config';
import { Model, Types } from 'mongoose';
import { AiInteractionDocument } from './ai-interaction.schema';
import { WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { AssignmentDocument } from '../assignments/assignment.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AiTutorService {
    private interactionModel;
    private sessionModel;
    private assignmentModel;
    private configService;
    constructor(interactionModel: Model<AiInteractionDocument>, sessionModel: Model<WritingSessionDocument>, assignmentModel: Model<AssignmentDocument>, configService: ConfigService);
    generateHint(dto: {
        sessionId: string;
        currentText?: string;
        pauseDurationMs?: number;
    }, user: AuthUser): Promise<{
        id: string;
        redactedTypes: string[];
        sessionId: Types.ObjectId;
        studentId: Types.ObjectId;
        studentTextContext: string;
        aiHintResponse: {
            guidingQuestions: string[];
            structuralHint: string;
            focusArea: string;
            encouragement: string;
        };
        interventionType: "socratic_question" | "structure_hint" | "grammar_nudge";
        piiRedactionsCount: number;
        provider: string;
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
    findAll(user: AuthUser): Promise<{
        id: string;
        sessionId: Types.ObjectId;
        studentId: Types.ObjectId;
        studentTextContext: string;
        aiHintResponse: {
            guidingQuestions: string[];
            structuralHint: string;
            focusArea: string;
            encouragement: string;
        };
        interventionType: "socratic_question" | "structure_hint" | "grammar_nudge";
        piiRedactionsCount: number;
        provider: string;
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
    findBySession(sessionId: string): Promise<{
        id: string;
        sessionId: Types.ObjectId;
        studentId: Types.ObjectId;
        studentTextContext: string;
        aiHintResponse: {
            guidingQuestions: string[];
            structuralHint: string;
            focusArea: string;
            encouragement: string;
        };
        interventionType: "socratic_question" | "structure_hint" | "grammar_nudge";
        piiRedactionsCount: number;
        provider: string;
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
    remove(id: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
}
