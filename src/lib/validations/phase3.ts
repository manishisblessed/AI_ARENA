import { z } from "zod";
import { AI_PROVIDER_IDS } from "@/lib/constants/providers";

export const diffQuerySchema = z.object({
  leftResponseId: z.string().cuid(),
  rightResponseId: z.string().cuid(),
});

export const manualWinnerSchema = z.object({
  provider: z.enum(AI_PROVIDER_IDS),
  model: z.string().min(1).max(100),
  responseId: z.string().cuid().optional(),
});

export const judgeResultSchema = z.object({
  winner: z.object({
    provider: z.enum(AI_PROVIDER_IDS),
    model: z.string(),
  }),
  score: z.number().min(0).max(10),
  reasoning: z.string(),
  rankings: z.array(
    z.object({
      provider: z.enum(AI_PROVIDER_IDS),
      model: z.string(),
      score: z.number().min(0).max(10),
    })
  ),
});

export type JudgeResult = z.infer<typeof judgeResultSchema>;
