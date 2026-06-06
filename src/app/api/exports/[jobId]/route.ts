import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { exportRepository } from "@/server/repositories/export.repository";
import { exportService } from "@/server/services/export.service";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ jobId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { jobId } = await context.params;

    const job = await exportRepository.findById(jobId);
    if (!job || job.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (job.status === "PENDING" || job.status === "PROCESSING") {
      return NextResponse.json({
        job: {
          id: job.id,
          status: job.status,
          format: job.format,
        },
      });
    }

    if (job.status === "FAILED") {
      return NextResponse.json(
        { error: job.error ?? "Export failed", status: job.status },
        { status: 500 }
      );
    }

    const file = await exportService.getExportFile(jobId, session.user.id);
    return new NextResponse(new Uint8Array(file.buffer), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `attachment; filename="${file.fileName}"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
