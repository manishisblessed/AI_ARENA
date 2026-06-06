import type { ExportFormat, ExportStatus } from "@prisma/client";
import { db } from "@/lib/db";

export class ExportRepository {
  async create(data: {
    comparisonId: string;
    userId: string;
    format: ExportFormat;
  }) {
    return db.exportJob.create({
      data: {
        comparisonId: data.comparisonId,
        userId: data.userId,
        format: data.format,
        status: "PENDING",
      },
    });
  }

  async findById(id: string) {
    return db.exportJob.findUnique({ where: { id } });
  }

  async updateStatus(
    id: string,
    data: {
      status: ExportStatus;
      filePath?: string;
      fileName?: string;
      error?: string;
    }
  ) {
    return db.exportJob.update({
      where: { id },
      data,
    });
  }

  async listForUser(userId: string, limit = 20) {
    return db.exportJob.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}

export const exportRepository = new ExportRepository();
