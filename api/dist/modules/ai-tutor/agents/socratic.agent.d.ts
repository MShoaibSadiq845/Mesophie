import { z } from 'zod';
export declare const SocraticOutputZod: z.ZodObject<{
    guidingQuestions: z.ZodArray<z.ZodString, "many">;
    structuralHint: z.ZodString;
    interventionType: z.ZodEnum<["socratic_question", "structure_hint", "grammar_nudge"]>;
    focusArea: z.ZodString;
    encouragement: z.ZodString;
}, "strip", z.ZodTypeAny, {
    interventionType?: "socratic_question" | "structure_hint" | "grammar_nudge";
    guidingQuestions?: string[];
    structuralHint?: string;
    focusArea?: string;
    encouragement?: string;
}, {
    interventionType?: "socratic_question" | "structure_hint" | "grammar_nudge";
    guidingQuestions?: string[];
    structuralHint?: string;
    focusArea?: string;
    encouragement?: string;
}>;
export type SocraticOutput = z.infer<typeof SocraticOutputZod>;
export declare function runSocraticAgent(params: {
    scrubbedText: string;
    assignmentTitle: string;
    instructions: string;
    language: 'English' | 'German';
    pauseDurationMs: number;
    apiKey?: string;
    baseUrl?: string;
    model?: string;
}): Promise<{
    output: SocraticOutput;
    provider: string;
}>;
