import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAuth } from "@/lib/session";
import { auditService } from "@/server/services/audit.service";
import { shareService } from "@/server/services/share.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const result = await shareService.createShareLink(id, session.user.id);
    await auditService.log({
      userId: session.user.id,
      action: "comparison.share",
      resource: "comparison",
      resourceId: id,
      metadata: { shareToken: result.shareToken },
      ip: getClientIp(_request),
      userAgent: getUserAgent(_request),
    });
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const result = await shareService.revokeShare(id, session.user.id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
