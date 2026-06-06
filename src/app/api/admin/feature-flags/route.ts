import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAdmin } from "@/lib/session";
import { featureFlagSchema } from "@/lib/validations/admin";
import { adminService } from "@/server/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const flags = await adminService.getFeatureFlags();
    return NextResponse.json({ flags });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdmin();
    const body = await request.json();
    const data = featureFlagSchema.parse(body);
    const flag = await adminService.createFeatureFlag(
      session.user.id,
      data,
      { ip: getClientIp(request), userAgent: getUserAgent(request) }
    );
    return NextResponse.json({ flag }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
