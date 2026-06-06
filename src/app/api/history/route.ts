import { NextResponse } from "next/server";
import { withApiLog } from "@/lib/api-guard";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { historyQuerySchema } from "@/lib/validations/comparison";
import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { comparisonService } from "@/server/services/comparison.service";

export async function GET(request: Request) {
  try {
    const session = await requireAuth();
    return withApiLog(request, session.user.id, async () => {
    const { searchParams } = new URL(request.url);

    const query = historyQuerySchema.parse({
      workspaceId: searchParams.get("workspaceId"),
      page: searchParams.get("page") ?? "1",
      limit: searchParams.get("limit") ?? "20",
      search: searchParams.get("search") || undefined,
      provider: searchParams.get("provider") || undefined,
      model: searchParams.get("model") || undefined,
      from: searchParams.get("from") || undefined,
      to: searchParams.get("to") || undefined,
    });

    await comparisonService.assertWorkspaceAccess(
      query.workspaceId,
      session.user.id,
      "VIEWER"
    );

    const result = await comparisonRepository.searchHistory(query);

    return NextResponse.json({
      comparisons: result.items,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
    });
  } catch (error) {
    return handleApiError(error);
  }
}
