import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAdmin } from "@/lib/session";
import { patchAnnouncementSchema } from "@/lib/validations/admin";
import { adminService } from "@/server/services/admin.service";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const data = patchAnnouncementSchema.parse(body);
    const announcement = await adminService.updateAnnouncement(
      session.user.id,
      id,
      data,
      { ip: getClientIp(request), userAgent: getUserAgent(request) }
    );
    return NextResponse.json({ announcement });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    await adminService.deleteAnnouncement(
      session.user.id,
      id,
      { ip: getClientIp(request), userAgent: getUserAgent(request) }
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
