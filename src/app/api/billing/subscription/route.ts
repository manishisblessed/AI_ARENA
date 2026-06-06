import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { billingService } from "@/server/services/billing.service";

export async function GET() {
  try {
    const session = await requireAuth();
    const subscription = await billingService.getSubscription(
      session.user.id
    );
    return NextResponse.json({ subscription });
  } catch (error) {
    return handleApiError(error);
  }
}
