import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { billingService } from "@/server/services/billing.service";

const bodySchema = z.object({
  plan: z.enum(["PRO", "AGENCY"]),
});

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { plan } = bodySchema.parse(body);

    const result = await billingService.createCheckoutSession(
      session.user.id,
      session.user.email ?? "",
      plan
    );

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
