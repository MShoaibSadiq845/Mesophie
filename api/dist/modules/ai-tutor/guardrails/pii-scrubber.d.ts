export interface PiiScrubResult {
    scrubbedText: string;
    redactionsCount: number;
    redactedTypes: string[];
}
export declare function scrubPii(input: string): PiiScrubResult;
