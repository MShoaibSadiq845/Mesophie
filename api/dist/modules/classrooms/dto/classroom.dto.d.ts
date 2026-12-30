export declare class CreateClassroomDto {
    name: string;
    gradeLevel: string;
    joinCode?: string;
}
export declare class UpdateClassroomDto {
    name?: string;
    gradeLevel?: string;
    joinCode?: string;
}
export declare class CreateStudentsDto {
    pseudonymId?: string;
    count?: number;
    prefix?: string;
}
export declare class UpdateStudentDto {
    pseudonymId?: string;
}
