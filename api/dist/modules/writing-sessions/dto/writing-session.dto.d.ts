export declare class CreateSessionDto {
    assignmentId: string;
}
export declare class UpdateSessionDto {
    currentText?: string;
    ocrText?: string;
    rawInkData?: any[];
    newRevisions?: {
        timestamp: number;
        action: string;
        textSnapshot: string;
        pauseDuration: number;
        strokeCount?: number;
        note?: string;
    }[];
    totalPauseMs?: number;
    deletionCount?: number;
    status?: 'draft' | 'submitted';
}
export declare class OcrRequestDto {
    strokes: any[];
    imageBase64?: string;
    language?: string;
}
