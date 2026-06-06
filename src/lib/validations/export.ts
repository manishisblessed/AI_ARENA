import { z } from "zod";

export const exportRequestSchema = z.object({
  format: z.enum(["markdown", "pdf", "docx"]),
  async: z.boolean().optional().default(false),
});

export type ExportRequest = z.infer<typeof exportRequestSchema>;
