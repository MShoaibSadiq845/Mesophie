import { AnalyticsService } from './analytics.service';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AnalyticsController {
    private analyticsService;
    constructor(analyticsService: AnalyticsService);
    publicStats(): Promise<{
        totalStudents: number;
        submittedEssays: number;
        avgProgressPercent: number;
        totalRevisions: number;
        pausesDetected: number;
        totalAiHints: number;
    }>;
    dashboard(user: AuthUser): Promise<{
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
    profile(studentId: string): Promise<(import("mongoose").Document<unknown, {}, import("./learning-profile.schema").LearningProfileDocument, {}, {}> & import("./learning-profile.schema").LearningProfile & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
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
}
