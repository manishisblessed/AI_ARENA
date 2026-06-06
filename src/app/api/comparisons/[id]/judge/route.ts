import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAuth } from "@/lib/session";
import { auditService } from "@/server/services/audit.service";
import { judgeService } from "@/server/services/judge.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const judgement = await judgeService.runJudge(id, session.user.id);
    await auditService.log({
      userId: session.user.id,
      action: "comparison.judge",
      resource: "comparison",
      resourceId: id,
      ip: getClientIp(request),
      userAgent: getUserAgent(request),
    });
    return NextResponse.json({ judgement });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const judgement = await judgeService.getJudgement(id, session.user.id);
    return NextResponse.json({ judgement });
  } catch (error) {
    return handleApiError(error);
  }
}
