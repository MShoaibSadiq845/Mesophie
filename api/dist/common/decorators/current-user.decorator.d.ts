export interface AuthUser {
    userId: string;
    role: 'admin' | 'teacher' | 'student';
    email?: string;
    name?: string;
    pseudonymId?: string;
    teacherId?: string;
    classroomId?: string;
    classCode?: string;
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
