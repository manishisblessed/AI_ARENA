import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/session";
import { adminService } from "@/server/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const providers = adminService.getProviderStatus();
    return NextResponse.json({ providers });
  } catch (error) {
    return handleApiError(error);
  }
}
