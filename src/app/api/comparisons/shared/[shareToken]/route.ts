import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { shareService } from "@/server/services/share.service";

type RouteContext = { params: Promise<{ shareToken: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { shareToken } = await context.params;
    const comparison = await shareService.getPublicComparison(shareToken);
    return NextResponse.json({
      comparison: {
        id: comparison.id,
        status: comparison.status,
        createdAt: comparison.createdAt,
        prompt: { content: comparison.prompt.content },
        modelResponses: comparison.modelResponses.map((r) => ({
          id: r.id,
          provider: r.provider,
          model: r.model,
          response: r.response,
          responseTime: r.responseTime,
          tokenUsage: r.tokenUsage,
          status: r.status,
        })),
        aiJudgement: comparison.aiJudgement,
        manualSelection: comparison.manualSelection,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
