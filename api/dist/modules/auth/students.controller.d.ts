import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
declare class StudentJoinDto {
    classCode: string;
    pseudonymId: string;
}
export declare class StudentsController {
    private authService;
    private configService;
    constructor(authService: AuthService, configService: ConfigService);
    join(dto: StudentJoinDto, res: Response): Promise<{
        accessToken: string;
        user: {
            classroomName: string;
            joinCode: string;
            classCode: string;
            id: any;
            role: any;
            name: any;
            email: any;
            address: any;
            avatarUrl: any;
            pseudonymId: any;
            teacherId: any;
            classroomId: any;
        };
    }>;
}
export {};
