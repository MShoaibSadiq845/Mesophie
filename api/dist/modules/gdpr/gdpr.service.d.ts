import { Model, Types } from 'mongoose';
import { UserDocument } from '../users/user.schema';
import { ClassroomDocument } from '../classrooms/classroom.schema';
import { AssignmentDocument } from '../assignments/assignment.schema';
import { WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { AiInteractionDocument } from '../ai-tutor/ai-interaction.schema';
import { LearningProfileDocument } from '../analytics/learning-profile.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class GdprService {
    private userModel;
    private classroomModel;
    private assignmentModel;
    private sessionModel;
    private interactionModel;
    private profileModel;
    constructor(userModel: Model<UserDocument>, classroomModel: Model<ClassroomDocument>, assignmentModel: Model<AssignmentDocument>, sessionModel: Model<WritingSessionDocument>, interactionModel: Model<AiInteractionDocument>, profileModel: Model<LearningProfileDocument>);
    getPrivacyStatus(requester: AuthUser): Promise<{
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
    exportUserData(userId: string, requester: AuthUser): Promise<{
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
        classrooms: (import("mongoose").FlattenMaps<ClassroomDocument> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        })[];
        assignments: (import("mongoose").FlattenMaps<AssignmentDocument> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        })[];
        writingSessions: (import("mongoose").FlattenMaps<WritingSessionDocument> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        })[];
        aiInteractions: (import("mongoose").FlattenMaps<AiInteractionDocument> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        })[];
        learningProfile: import("mongoose").FlattenMaps<LearningProfileDocument> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        };
    }>;
    eraseUserData(userId: string, requester: AuthUser): Promise<{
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
    getProgressReport(requester: AuthUser): Promise<{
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
}
