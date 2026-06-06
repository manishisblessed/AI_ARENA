export interface ComparisonExportData {
  id: string;
  status: string;
  prompt: string;
  createdAt: Date;
  responses: Array<{
    provider: string;
    model: string;
    content: string | null;
    error: string | null;
    metrics?: {
      responseTimeMs: number;
      tokenUsage: number;
      cost: number;
    };
  }>;
  judgement?: {
    winnerProvider: string;
    winnerModel: string;
    score: number;
    reasoning: string;
  };
  manualWinner?: {
    provider: string;
    model: string;
  };
}

export type ExportFormatType = "markdown" | "pdf" | "docx";

export const FORMAT_MIME: Record<ExportFormatType, string> = {
  markdown: "text/markdown",
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export const FORMAT_EXT: Record<ExportFormatType, string> = {
  markdown: "md",
  pdf: "pdf",
  docx: "docx",
};
