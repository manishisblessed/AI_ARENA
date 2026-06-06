import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { ExportFormat } from "@prisma/client";
import { NotFoundError, PlanLimitError } from "@/lib/rbac";
import { generateDocx } from "@/server/export/generators/docx";
import { generateMarkdown } from "@/server/export/generators/markdown";
import { generatePdf } from "@/server/export/generators/pdf";
import {
  FORMAT_EXT,
  FORMAT_MIME,
  type ComparisonExportData,
  type ExportFormatType,
} from "@/server/export/types";
import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { exportRepository } from "@/server/repositories/export.repository";
import { comparisonService } from "@/server/services/comparison.service";
import { subscriptionService } from "@/server/services/subscription.service";

const EXPORT_DIR = path.join(process.cwd(), "storage", "exports");

function toPrismaFormat(format: ExportFormatType): ExportFormat {
  const map: Record<ExportFormatType, ExportFormat> = {
    markdown: "MARKDOWN",
    pdf: "PDF",
    docx: "DOCX",
  };
  return map[format];
}

export class ExportService {
  private async ensureExportDir() {
    await mkdir(EXPORT_DIR, { recursive: true });
  }

  async buildExportData(
    comparisonId: string,
    userId: string
  ): Promise<ComparisonExportData> {
    const comparison = await comparisonService.getForUser(comparisonId, userId);

    return {
      id: comparison.id,
      status: comparison.status,
      prompt: comparison.prompt.content,
      createdAt: comparison.createdAt,
      responses: comparison.modelResponses.map((r) => ({
        provider: r.provider,
        model: r.model,
        content: r.response,
        error: r.error,
        metrics:
          r.responseTime != null
            ? {
                responseTimeMs: r.responseTime,
                tokenUsage: r.tokenUsage ?? 0,
                cost: Number(r.cost ?? 0),
              }
            : undefined,
      })),
      judgement: comparison.aiJudgement
        ? {
            winnerProvider: comparison.aiJudgement.winnerProvider,
            winnerModel: comparison.aiJudgement.winnerModel,
            score: Number(comparison.aiJudgement.score),
            reasoning: comparison.aiJudgement.reasoning,
          }
        : undefined,
      manualWinner: comparison.manualSelection
        ? {
            provider: comparison.manualSelection.provider,
            model: comparison.manualSelection.model,
          }
        : undefined,
    };
  }

  async generateBuffer(
    data: ComparisonExportData,
    format: ExportFormatType
  ): Promise<Buffer> {
    switch (format) {
      case "markdown":
        return Buffer.from(generateMarkdown(data), "utf-8");
      case "pdf":
        return generatePdf(data);
      case "docx":
        return generateDocx(data);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  getFileName(comparisonId: string, format: ExportFormatType): string {
    const date = new Date().toISOString().slice(0, 10);
    return `ai-arena-${comparisonId.slice(0, 8)}-${date}.${FORMAT_EXT[format]}`;
  }

  async createExport(
    comparisonId: string,
    userId: string,
    format: ExportFormatType,
    options?: { async?: boolean }
  ) {
    const { limits } = await subscriptionService.getUserPlan(userId);
    if (!limits.exports) {
      throw new PlanLimitError(
        "Exports are available on Pro and Agency plans. Upgrade to export comparisons."
      );
    }

    const comparison = await comparisonRepository.findById(comparisonId);
    if (!comparison) throw new NotFoundError("Comparison not found");

    const useQueue = options?.async && Boolean(process.env.REDIS_URL);

    const job = await exportRepository.create({
      comparisonId,
      userId,
      format: toPrismaFormat(format),
    });

    if (useQueue) {
      const { addExportJob } = await import("@/server/queue/export.queue");
      await addExportJob(job.id);
      return { job, async: true };
    }

    await this.processExportJob(job.id);
    const completed = await exportRepository.findById(job.id);
    return { job: completed!, async: false };
  }

  async processExportJob(jobId: string) {
    const job = await exportRepository.findById(jobId);
    if (!job) throw new NotFoundError("Export job not found");

    await exportRepository.updateStatus(jobId, { status: "PROCESSING" });

    try {
      const data = await this.buildExportData(job.comparisonId, job.userId);
      const format = job.format.toLowerCase() as ExportFormatType;
      const buffer = await this.generateBuffer(data, format);
      const fileName = this.getFileName(job.comparisonId, format);

      await this.ensureExportDir();
      const filePath = path.join(EXPORT_DIR, `${jobId}-${fileName}`);
      await writeFile(filePath, buffer);

      await exportRepository.updateStatus(jobId, {
        status: "COMPLETED",
        filePath,
        fileName,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Export failed";
      await exportRepository.updateStatus(jobId, {
        status: "FAILED",
        error: message,
      });
      throw err;
    }
  }

  async getExportFile(jobId: string, userId: string) {
    const job = await exportRepository.findById(jobId);
    if (!job || job.userId !== userId) {
      throw new NotFoundError("Export not found");
    }
    if (job.status !== "COMPLETED" || !job.filePath) {
      throw new Error("Export is not ready");
    }

    const buffer = await readFile(job.filePath);
    const format = job.format.toLowerCase() as ExportFormatType;

    return {
      buffer,
      fileName: job.fileName ?? `export.${FORMAT_EXT[format]}`,
      mimeType: FORMAT_MIME[format],
    };
  }
}

export const exportService = new ExportService();
