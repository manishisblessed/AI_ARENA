import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAdmin } from "@/lib/session";
import { patchFeatureFlagSchema } from "@/lib/validations/admin";
import { adminService } from "@/server/services/admin.service";

type Params = { params: Promise<{ key: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireAdmin();
    const { key } = await params;
    const body = await request.json();
    const data = patchFeatureFlagSchema.parse(body);
    const flag = await adminService.updateFeatureFlag(
      session.user.id,
      decodeURIComponent(key),
      data,
      { ip: getClientIp(request), userAgent: getUserAgent(request) }
    );
    return NextResponse.json({ flag });
  } catch (error) {
    return handleApiError(error);
  }
}
