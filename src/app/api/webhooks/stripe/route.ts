import { NextResponse } from "next/server";
import { captureException } from "@/lib/sentry";
import { billingService } from "@/server/services/billing.service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("stripe-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing stripe-signature" },
        { status: 400 }
      );
    }

    const payload = await request.text();
    await billingService.handleWebhookEvent(payload, signature);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[Stripe Webhook]", error);
    captureException(error);
    if (
      error instanceof Error &&
      error.message.includes("signature")
    ) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
