import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import { UsersService } from '../users/users.service';
import { ClassroomDocument } from '../classrooms/classroom.schema';
import { TeacherLoginDto, TeacherRegisterDto, StudentLoginDto, UpdateProfileDto } from './dto/auth.dto';
export declare class AuthService {
    private usersService;
    private jwtService;
    private classroomModel;
    constructor(usersService: UsersService, jwtService: JwtService, classroomModel: Model<ClassroomDocument>);
    private buildTokenPayload;
    private sanitizeUser;
    registerTeacher(dto: TeacherRegisterDto): Promise<{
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
    private assertNotRestricted;
    loginTeacher(dto: TeacherLoginDto): Promise<{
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
    loginStudent(dto: StudentLoginDto): Promise<{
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
    joinStudentByClassCode(dto: {
        classCode: string;
        pseudonymId: string;
    }): Promise<{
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
    getMe(userId: string): Promise<any>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<{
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
    loginWithGoogleProfile(profile: {
        email: string;
        name?: string;
        avatarUrl?: string;
        googleId: string;
    }): Promise<{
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
}
