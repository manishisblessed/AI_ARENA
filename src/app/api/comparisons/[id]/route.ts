import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { comparisonService } from "@/server/services/comparison.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const comparison = await comparisonService.getForUser(
      id,
      session.user.id
    );
    return NextResponse.json({ comparison });
  } catch (error) {
    return handleApiError(error);
  }
}
