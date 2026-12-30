import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { StudentLoginDto, TeacherLoginDto, TeacherRegisterDto, UpdateProfileDto } from './dto/auth.dto';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AuthController {
    private authService;
    private configService;
    constructor(authService: AuthService, configService: ConfigService);
    private getCookieOptions;
    private setAuthCookie;
    register(dto: TeacherRegisterDto): Promise<{
        message: string;
        user: {
            id: any;
            role: any;
            name: any;
            email: any;
            address: any;
            avatarUrl: any;
            pseudonymId: any;
            teacherId: any;
            classroomId: any;
            classCode: any;
        };
    }>;
    login(dto: TeacherLoginDto, res: Response): Promise<{
        accessToken: string;
        user: {
            id: any;
            role: any;
            name: any;
            email: any;
            address: any;
            avatarUrl: any;
            pseudonymId: any;
            teacherId: any;
            classroomId: any;
            classCode: any;
        };
    }>;
    studentLogin(dto: StudentLoginDto, res: Response): Promise<{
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
    logout(res: Response): Promise<{
        message: string;
    }>;
    me(user: AuthUser): Promise<any>;
    updateProfile(user: AuthUser, dto: UpdateProfileDto): Promise<{
        id: any;
        role: any;
        name: any;
        email: any;
        address: any;
        avatarUrl: any;
        pseudonymId: any;
        teacherId: any;
        classroomId: any;
        classCode: any;
    }>;
    googleAuth(res: Response): Promise<void>;
    googleCallback(code: string, oauthError: string, res: Response): Promise<void>;
}
