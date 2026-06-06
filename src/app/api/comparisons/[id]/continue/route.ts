import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { withApiLog, withRateLimit } from "@/lib/api-guard";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAuth } from "@/lib/session";
import { continueComparisonSchema } from "@/lib/validations/comparison";
import { comparisonService } from "@/server/services/comparison.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const path = new URL(request.url).pathname;

    return withApiLog(request, session.user.id, async () => {
      const body = await request.json();
      const input = continueComparisonSchema.parse(body);

      return withRateLimit(
        `comparison:${session.user.id}`,
        30,
        60_000,
        async () => {
          const comparison = await comparisonService.continueConversation(
            id,
            session.user.id,
            input.prompt,
            {
              ip: getClientIp(request),
              userAgent: getUserAgent(request),
            }
          );

          return NextResponse.json(
            {
              comparison: {
                id: comparison.id,
                status: comparison.status,
                prompt: comparison.prompt.content,
                modelResponses: comparison.modelResponses,
              },
            },
            { status: 201 }
          );
        },
        { request, userId: session.user.id, path }
      );
    });
  } catch (error) {
    return handleApiError(error);
  }
}
