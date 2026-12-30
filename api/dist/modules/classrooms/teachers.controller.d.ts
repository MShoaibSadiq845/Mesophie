import { ClassroomsService } from './classrooms.service';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class TeachersController {
    private classroomsService;
    constructor(classroomsService: ClassroomsService);
    getTeacherStudents(teacherId: string, user: AuthUser, search?: string, classCode?: string, page?: string, limit?: string): Promise<{
        data: {
            id: any;
            pseudonymId: any;
            classCode: any;
            className: any;
            classroomId: any;
            isRestricted: boolean;
            status: any;
            joinedAt: any;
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
}
