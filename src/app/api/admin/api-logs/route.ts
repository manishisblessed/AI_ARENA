import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/session";
import { apiLogsQuerySchema } from "@/lib/validations/admin";
import { apiLogRepository } from "@/server/repositories/api-log.repository";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const query = apiLogsQuerySchema.parse({
      path: searchParams.get("path") ?? undefined,
      userId: searchParams.get("userId") ?? undefined,
      statusCode: searchParams.get("statusCode") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await apiLogRepository.list(query);
    const stats = await apiLogRepository.getStats(
      new Date(Date.now() - 24 * 60 * 60 * 1000)
    );

    return NextResponse.json({ ...result, stats24h: stats });
  } catch (error) {
    return handleApiError(error);
  }
}
