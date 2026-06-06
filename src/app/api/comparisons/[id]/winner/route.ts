import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { manualWinnerSchema } from "@/lib/validations/phase3";
import { comparisonService } from "@/server/services/comparison.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const body = await request.json();
    const data = manualWinnerSchema.parse(body);

    const selection = await comparisonService.setManualWinner(
      id,
      session.user.id,
      data.provider,
      data.model
    );

    return NextResponse.json({ selection });
  } catch (error) {
    return handleApiError(error);
  }
}
