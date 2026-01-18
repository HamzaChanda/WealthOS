import { z } from "zod";

export const AISuggestionSchema = z.object({
    projectSuggestion: z.object({
        name: z.string(),
        description: z.string(),
        skills: z.array(z.string()),
        estimatedHours: z.number(),
        marketValueIncrease: z.string(),
    }),
    savingTip: z.object({
        tip: z.string(),
        potentialSavings: z.number(),
    }),
    studyHoursToEarn: z.number(),
    motivationalMessage: z.string(),
});

export type AISuggestion = z.infer<typeof AISuggestionSchema>;
