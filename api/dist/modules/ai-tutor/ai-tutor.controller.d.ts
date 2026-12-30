import { AiTutorService } from './ai-tutor.service';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AiTutorController {
    private aiTutorService;
    constructor(aiTutorService: AiTutorService);
    generateHint(body: {
        sessionId: string;
        currentText?: string;
        pauseDurationMs?: number;
    }, user: AuthUser): Promise<{
        id: string;
        redactedTypes: string[];
        sessionId: import("mongoose").Types.ObjectId;
        studentId: import("mongoose").Types.ObjectId;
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
        sessionId: import("mongoose").Types.ObjectId;
        studentId: import("mongoose").Types.ObjectId;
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
    findBySession(sessionId: string): Promise<{
        id: string;
        sessionId: import("mongoose").Types.ObjectId;
        studentId: import("mongoose").Types.ObjectId;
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
    remove(id: string, user: AuthUser): Promise<{
        message: string;
        id: string;
    }>;
}
