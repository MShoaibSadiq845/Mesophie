import { OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { UserDocument } from '../users/user.schema';
import { ClassroomDocument } from '../classrooms/classroom.schema';
import { AssignmentDocument } from '../assignments/assignment.schema';
import { WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { AiInteractionDocument } from '../ai-tutor/ai-interaction.schema';
export declare class AdminService implements OnModuleInit {
    private userModel;
    private classroomModel;
    private assignmentModel;
    private sessionModel;
    private interactionModel;
    private readonly logger;
    constructor(userModel: Model<UserDocument>, classroomModel: Model<ClassroomDocument>, assignmentModel: Model<AssignmentDocument>, sessionModel: Model<WritingSessionDocument>, interactionModel: Model<AiInteractionDocument>);
    onModuleInit(): Promise<void>;
    getOverview(daysParam?: number): Promise<{
        kpis: {
            totalTeachers: number;
            totalStudents: number;
            totalClassrooms: number;
            totalAssignments: number;
            totalSessions: number;
            totalAiHints: number;
            restrictedAccounts: number;
        };
        timeSeries: {
            date: string;
            newUsers: number;
            sessions: number;
            submissions: number;
            aiHints: number;
        }[];
        accountStatusBreakdown: {
            name: string;
            value: number;
            color: string;
        }[];
        aiProviderBreakdown: {
            name: string;
            value: any;
            color: string;
        }[];
        entityActivity: {
            name: string;
            count: number;
        }[];
        teacherStudentBars: {
            name: any;
            students: number;
            classes: number;
        }[];
        assignmentUrgency: {
            active: number;
            dueSoon: number;
        };
        updatedAt: string;
    }>;
    private buildMeta;
    getTeachers(search?: string, status?: 'all' | 'active' | 'restricted', page?: number, limit?: number): Promise<{
        data: {
            id: any;
            name: any;
            email: any;
            avatarUrl: any;
            isRestricted: boolean;
            restrictionReason: any;
            restrictedAt: any;
            classroomCount: any;
            assignmentCount: any;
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
    createTeacher(dto: {
        fullName: string;
        email: string;
        password: string;
    }): Promise<{
        id: string;
        name: string;
        email: string;
        role: "teacher" | "student" | "admin";
        isRestricted: boolean;
        classroomCount: number;
        assignmentCount: number;
        createdAt: any;
    }>;
    getTeachersSummary(search?: string, status?: 'all' | 'active' | 'restricted', page?: number, limit?: number): Promise<{
        data: {
            id: any;
            name: any;
            email: any;
            isRestricted: boolean;
            restrictionReason: any;
            classCount: number;
            classroomCount: number;
            assignmentCount: number;
            studentCount: number;
            classBreakdown: {
                id: any;
                name: any;
                classCode: any;
                isActive: boolean;
                studentCount: number;
            }[];
            students: {
                id: any;
                pseudonymId: any;
                classCode: any;
                className: any;
                status: any;
                joinedAt: any;
            }[];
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
    getStudents(search?: string, status?: 'all' | 'active' | 'restricted', page?: number, limit?: number): Promise<{
        data: {
            id: any;
            pseudonymId: any;
            classCode: any;
            className: any;
            teacherName: any;
            teacherEmail: any;
            isRestricted: boolean;
            restrictionReason: any;
            restrictedAt: any;
            sessionsCount: any;
            totalWords: any;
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
    getClassrooms(search?: string, page?: number, limit?: number): Promise<{
        data: {
            id: any;
            name: any;
            gradeLevel: any;
            joinCode: any;
            studentCount: any;
            teacherName: any;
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
    getRestrictions(search?: string, page?: number, limit?: number): Promise<{
        data: {
            id: any;
            role: any;
            label: any;
            name: any;
            reason: any;
            restrictedAt: any;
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
    updateUserRestriction(targetUserId: string, adminUserId: string, body: {
        isRestricted: boolean;
        reason?: string;
    }): Promise<{
        id: string;
        role: "teacher" | "student";
        label: string;
        isRestricted: boolean;
        restrictionReason: string;
        restrictedAt: Date;
    }>;
    getPlatformData(search?: string): Promise<{
        classrooms: {
            id: any;
            name: any;
            gradeLevel: any;
            joinCode: any;
            studentCount: any;
            teacherName: any;
            createdAt: any;
        }[];
        assignments: {
            id: any;
            title: any;
            subject: any;
            language: any;
            targetWordCount: any;
            dueDate: any;
            className: any;
            joinCode: any;
            teacherName: any;
            createdAt: any;
        }[];
        recentSessions: {
            id: any;
            assignmentTitle: any;
            studentLabel: any;
            wordCount: any;
            status: any;
            updatedAt: any;
        }[];
        recentHints: {
            id: any;
            studentLabel: any;
            focusArea: any;
            provider: any;
            piiRedactionsCount: any;
            createdAt: any;
        }[];
        restrictionsLog: {
            id: any;
            role: any;
            label: any;
            name: any;
            reason: any;
            restrictedAt: any;
        }[];
    }>;
    updateTeacherPassword(id: string, password: string): Promise<{
        id: string;
        name: string;
        email: string;
        updated: boolean;
    }>;
}
