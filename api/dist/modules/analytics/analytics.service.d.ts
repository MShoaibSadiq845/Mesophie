import { Model, Types } from 'mongoose';
import { LearningProfile, LearningProfileDocument } from './learning-profile.schema';
import { WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { AssignmentDocument } from '../assignments/assignment.schema';
import { ClassroomDocument } from '../classrooms/classroom.schema';
import { UserDocument } from '../users/user.schema';
import { AiInteractionDocument } from '../ai-tutor/ai-interaction.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AnalyticsService {
    private profileModel;
    private sessionModel;
    private assignmentModel;
    private classroomModel;
    private userModel;
    private interactionModel;
    constructor(profileModel: Model<LearningProfileDocument>, sessionModel: Model<WritingSessionDocument>, assignmentModel: Model<AssignmentDocument>, classroomModel: Model<ClassroomDocument>, userModel: Model<UserDocument>, interactionModel: Model<AiInteractionDocument>);
    analyzeSubmittedSession(studentId: string, text: string): Promise<import("mongoose").Document<unknown, {}, LearningProfileDocument, {}, {}> & LearningProfile & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getProfile(studentId: string): Promise<(import("mongoose").Document<unknown, {}, LearningProfileDocument, {}, {}> & LearningProfile & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }) | {
        studentId: string;
        recurringErrors: {
            category: string;
            count: number;
            lastSeen: Date;
            exampleTip: string;
        }[];
        competencyScores: {
            argumentation: number;
            structure: number;
            grammar: number;
            criticalThinking: number;
        };
        aiSummaryReport: string;
    }>;
    getDashboardOverview(user: AuthUser): Promise<{
        role: string;
        stats: ({
            label: string;
            value: number;
            icon: string;
        } | {
            label: string;
            value: string;
            icon: string;
        })[];
        recentAssignments: {
            id: string;
            title: string;
            subject: string;
            language: "English" | "German";
            targetWordCount: number;
            currentWordCount: number;
            dueDate: Date;
            sessionId: string;
            status: string;
        }[];
        dailyProgress: import("./learning-profile.schema").RecurringErrorItem[];
        recentSessions: {
            id: string;
            assignmentTitle: any;
            subject: any;
            wordCount: number;
            strokeCount: number;
            status: "draft" | "submitted";
            updatedAt: any;
        }[];
        upcomingDeadlines: {
            id: string;
            title: string;
            dueDate: Date;
            subject: string;
        }[];
        competencyScores: {
            argumentation: number;
            structure: number;
            grammar: number;
            criticalThinking: number;
        };
        aiSummaryReport: string;
    } | {
        role: "admin" | "teacher";
        stats: ({
            label: string;
            value: number;
            icon: string;
        } | {
            label: string;
            value: string;
            icon: string;
        })[];
        recentAssignments: {
            id: string;
            title: string;
            subject: string;
            language: "English" | "German";
            targetWordCount: number;
            currentWordCount: number;
            dueDate: Date;
            submissions: number;
            totalSessions: number;
        }[];
        dailyProgress: {
            category: string;
            count: number;
            exampleTip: string;
        }[];
        recentSessions: {
            id: string;
            assignmentTitle: any;
            studentLabel: any;
            subject: any;
            wordCount: number;
            strokeCount: number;
            status: "draft" | "submitted";
            updatedAt: any;
        }[];
        upcomingDeadlines: {
            id: string;
            title: string;
            dueDate: Date;
            subject: string;
        }[];
        competencyScores: {
            argumentation: number;
            structure: number;
            grammar: number;
            criticalThinking: number;
        };
        aiSummaryReport: string;
    }>;
    getPublicStats(): Promise<{
        totalStudents: number;
        submittedEssays: number;
        avgProgressPercent: number;
        totalRevisions: number;
        pausesDetected: number;
        totalAiHints: number;
    }>;
}
