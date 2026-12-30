import { GdprService } from './gdpr.service';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class GdprController {
    private gdprService;
    constructor(gdprService: GdprService);
    getStatus(user: AuthUser): Promise<{
        checkedAt: string;
        euHosting: {
            region: string;
            city: string;
            status: string;
            sessionsProtected: number;
        };
        piiScrubber: {
            active: boolean;
            status: string;
            aiCallsScrubbed: number;
            maskedPatterns: string[];
        };
        encryption: {
            status: string;
            transport: string;
            atRest: string;
            databaseSsl: boolean;
            cookiePolicy: string;
        };
    }>;
    getProgressReport(user: AuthUser): Promise<{
        generatedAt: string;
        teacher: {
            id: string;
            name: string;
            email: string;
            role: "admin" | "teacher" | "student";
        };
        summary: {
            totalClasses: number;
            totalStudents: number;
            totalAssignments: number;
            totalSessions: number;
            submittedSessions: number;
            totalAiHints: number;
            averageProgressPercent: number;
        };
        classBreakdown: {
            classId: any;
            className: any;
            classCode: any;
            studentCount: number;
            assignmentCount: number;
            completedCount: number;
            completionRate: number;
            avgProgress: number;
        }[];
        activitySeries: {
            date: string;
            sessions: number;
            hints: number;
        }[];
        studentRecords: {
            studentId: any;
            pseudonymId: any;
            classId: any;
            className: any;
            classCode: any;
            assignmentsCompleted: number;
            totalAssignments: number;
            writingSessions: number;
            submittedSessions: number;
            aiHintsUsed: number;
            progressPercent: number;
            status: string;
        }[];
    }>;
    exportData(userId: string, user: AuthUser): Promise<{
        exportMetadata: {
            platform: string;
            gdprBasis: string;
            euRegion: string;
            exportedAt: string;
        };
        user: {
            id: string;
            role: "admin" | "teacher" | "student";
            name: string;
            email: string;
            pseudonymId: string;
        };
        classrooms: (import("mongoose").FlattenMaps<import("../classrooms/classroom.schema").ClassroomDocument> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        assignments: (import("mongoose").FlattenMaps<import("../assignments/assignment.schema").AssignmentDocument> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        writingSessions: (import("mongoose").FlattenMaps<import("../writing-sessions/writing-session.schema").WritingSessionDocument> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        aiInteractions: (import("mongoose").FlattenMaps<import("../ai-tutor/ai-interaction.schema").AiInteractionDocument> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        learningProfile: import("mongoose").FlattenMaps<import("../analytics/learning-profile.schema").LearningProfileDocument> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        };
    }>;
    eraseData(userId: string, user: AuthUser): Promise<{
        erased: boolean;
        gdprBasis: string;
        erasedAt: string;
        deletedCounts: {
            users: number;
            writingSessions: number;
            aiInteractions: number;
            learningProfiles: number;
        };
    }>;
}
