import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { billingService } from "@/server/services/billing.service";

export async function POST() {
  try {
    const session = await requireAuth();
    const result = await billingService.createPortalSession(session.user.id);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
