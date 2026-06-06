import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { requireAdmin } from "@/lib/session";
import { announcementSchema } from "@/lib/validations/admin";
import { adminService } from "@/server/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const announcements = await adminService.listAnnouncements();
    return NextResponse.json({ announcements });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdmin();
    const body = await request.json();
    const data = announcementSchema.parse(body);
    const announcement = await adminService.createAnnouncement(
      session.user.id,
      data,
      { ip: getClientIp(request), userAgent: getUserAgent(request) }
    );
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
