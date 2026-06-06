import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { withApiLog, withRateLimit } from "@/lib/api-guard";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAuth } from "@/lib/session";
import { createComparisonSchema } from "@/lib/validations/comparison";
import { comparisonService } from "@/server/services/comparison.service";

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const path = new URL(request.url).pathname;

    return withApiLog(request, session.user.id, async () => {
      const body = await request.json();
      const input = createComparisonSchema.parse(body);

      return withRateLimit(
        `comparison:${session.user.id}`,
        30,
        60_000,
        async () => {
          const comparison = await comparisonService.create(
            session.user.id,
            input,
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
