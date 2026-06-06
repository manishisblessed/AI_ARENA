import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { withRateLimit } from "@/lib/api-guard";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAuth } from "@/lib/session";
import { exportRequestSchema } from "@/lib/validations/export";
import { auditService } from "@/server/services/audit.service";
import { exportService } from "@/server/services/export.service";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;

    return withRateLimit(
      `export:${session.user.id}`,
      10,
      60_000,
      async () => {
        const body = await request.json().catch(() => ({}));
        const { format, async: useAsync } = exportRequestSchema.parse(body);

        const { job, async: isAsync } = await exportService.createExport(
          id,
          session.user.id,
          format,
          { async: useAsync }
        );

        await auditService.log({
          userId: session.user.id,
          action: "comparison.export",
          resource: "comparison",
          resourceId: id,
          metadata: { format, jobId: job.id, async: isAsync },
          ip: getClientIp(request),
          userAgent: getUserAgent(request),
        });

        if (isAsync) {
          return NextResponse.json({
            job: {
              id: job.id,
              status: job.status,
              format: job.format,
            },
          });
        }

        const file = await exportService.getExportFile(job.id, session.user.id);
        return new NextResponse(new Uint8Array(file.buffer), {
          headers: {
            "Content-Type": file.mimeType,
            "Content-Disposition": `attachment; filename="${file.fileName}"`,
          },
        });
      }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
