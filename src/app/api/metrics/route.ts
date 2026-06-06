import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { metricsService } from "@/server/services/metrics.service";

const querySchema = z.object({
  workspaceId: z.string().cuid(),
});

export async function GET(request: Request) {
  try {
    const session = await requireAuth();
    const { searchParams } = new URL(request.url);
    const { workspaceId } = querySchema.parse({
      workspaceId: searchParams.get("workspaceId"),
    });

    const metrics = await metricsService.getWorkspaceMetrics(
      workspaceId,
      session.user.id
    );

    return NextResponse.json({ metrics });
  } catch (error) {
    return handleApiError(error);
  }
}
