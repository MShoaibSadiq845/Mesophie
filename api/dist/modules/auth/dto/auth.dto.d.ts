export declare class TeacherRegisterDto {
    name: string;
    email: string;
    password: string;
    role?: 'teacher' | 'admin';
}
export declare class TeacherLoginDto {
    email: string;
    password: string;
}
export declare class StudentLoginDto {
    joinCode: string;
    pseudonymId: string;
}
export declare class UpdateProfileDto {
    name?: string;
    address?: string;
    avatarUrl?: string;
}
