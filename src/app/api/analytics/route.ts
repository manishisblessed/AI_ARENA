import { NextResponse } from "next/server";
import { z } from "zod";
import { withApiLog } from "@/lib/api-guard";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { analyticsService } from "@/server/services/analytics.service";

const querySchema = z.object({
  workspaceId: z.string().cuid(),
});

export async function GET(request: Request) {
  try {
    const session = await requireAuth();
    return withApiLog(request, session.user.id, async () => {
    const { searchParams } = new URL(request.url);
    const { workspaceId } = querySchema.parse({
      workspaceId: searchParams.get("workspaceId"),
    });

    const analytics = await analyticsService.getDashboard(
      workspaceId,
      session.user.id
    );

    return NextResponse.json({ analytics });
    });
  } catch (error) {
    return handleApiError(error);
  }
}
