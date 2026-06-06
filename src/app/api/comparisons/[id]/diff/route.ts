import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { diffQuerySchema } from "@/lib/validations/phase3";
import { comparisonService } from "@/server/services/comparison.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const query = diffQuerySchema.parse({
      leftResponseId: searchParams.get("leftResponseId"),
      rightResponseId: searchParams.get("rightResponseId"),
    });

    const diff = await comparisonService.getDiff(
      id,
      session.user.id,
      query.leftResponseId,
      query.rightResponseId
    );

    return NextResponse.json({ diff });
  } catch (error) {
    return handleApiError(error);
  }
}
