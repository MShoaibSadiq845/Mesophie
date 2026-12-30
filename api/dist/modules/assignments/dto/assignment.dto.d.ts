export declare class RubricCriterionDto {
    name: string;
    weight: number;
    description?: string;
}
export declare class CreateAssignmentDto {
    classroomId: string;
    title: string;
    instructions: string;
    subject?: string;
    language?: 'English' | 'German';
    targetWordCount?: number;
    rubricCriteria?: RubricCriterionDto[];
    dueDate?: string;
}
export declare class UpdateAssignmentDto {
    title?: string;
    instructions?: string;
    subject?: string;
    language?: 'English' | 'German';
    targetWordCount?: number;
    rubricCriteria?: RubricCriterionDto[];
    dueDate?: string;
}
