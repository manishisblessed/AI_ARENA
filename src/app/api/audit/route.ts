import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { auditService } from "@/server/services/audit.service";

export async function GET() {
  try {
    const session = await requireAuth();
    const logs = await auditService.getUserLogs(session.user.id, 100);
    return NextResponse.json({ logs });
  } catch (error) {
    return handleApiError(error);
  }
}
