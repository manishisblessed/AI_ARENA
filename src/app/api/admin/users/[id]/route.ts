import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAdmin } from "@/lib/session";
import { patchAdminUserSchema } from "@/lib/validations/admin";
import { adminService } from "@/server/services/admin.service";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = await adminService.getUser(id);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const data = patchAdminUserSchema.parse(body);

    const updated = await adminService.updateUser(
      session.user.id,
      id,
      data,
      { ip: getClientIp(request), userAgent: getUserAgent(request) }
    );

    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
