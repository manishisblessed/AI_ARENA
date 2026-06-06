import { z } from "zod";
import { AI_PROVIDER_IDS } from "@/lib/constants/providers";

export const modelSelectionSchema = z.object({
  provider: z.enum(AI_PROVIDER_IDS),
  model: z.string().min(1).max(100),
});

export const createComparisonSchema = z.object({
  workspaceId: z.string().cuid(),
  prompt: z.string().min(1).max(32000),
  models: z.array(modelSelectionSchema).min(1).max(4),
});

export const continueComparisonSchema = z.object({
  prompt: z.string().min(1).max(32000),
});

export const historyQuerySchema = z.object({
  workspaceId: z.string().cuid(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  search: z.string().max(200).optional(),
  provider: z.enum(AI_PROVIDER_IDS).optional(),
  model: z.string().max(100).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export type CreateComparisonInput = z.infer<typeof createComparisonSchema>;
export type ModelSelection = z.infer<typeof modelSelectionSchema>;
export type HistoryQueryInput = z.infer<typeof historyQuerySchema>;
